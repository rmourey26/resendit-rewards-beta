"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronLeft, PackageIcon, RefreshCw, CheckCircle } from "lucide-react"
import { trackPackage, initiateReturn } from "@/services/package-service"
import { blockchain } from "@/services/blockchain-service-factory"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircleIcon } from "lucide-react"
import { CoinsIcon } from "@/components/coins-icon"
import { SuiPackageReturn } from "@/components/sui-package-return"

export default function InitiateReturnPage() {
  const params = useParams()
  const router = useRouter()
  const packageId = params.id as string
  const [packageData, setPackageData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [walletConnected, setWalletConnected] = useState(false)
  const [transactionHash, setTransactionHash] = useState<string | null>(null)

  useEffect(() => {
    const fetchPackageData = async () => {
      setLoading(true)
      const data = await trackPackage(packageId)
      setPackageData(data)
      setLoading(false)
    }

    fetchPackageData()

    // Check if wallet is connected
    const checkWallet = async () => {
      const address = await blockchain.getAddress()
      setWalletConnected(!!address)
    }

    checkWallet()
  }, [packageId])

  const handleInitiateReturn = async () => {
    setSubmitting(true)
    setError(null)

    try {
      // First check if wallet is connected
      if (!walletConnected) {
        setError("Please connect your Sui wallet first")
        setSubmitting(false)
        return
      }

      // Initiate the return in our database
      const result = await initiateReturn(packageId)

      if (result) {
        // Show success message
        setSuccess(true)

        // Redirect after a short delay
        setTimeout(() => {
          router.push(`/packages/${packageId}`)
        }, 3000)
      } else {
        setError("Failed to initiate return. Please try again.")
      }
    } catch (error) {
      console.error("Error initiating return:", error)
      setError("An error occurred while initiating the return. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-tech-dark tech-grid flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-tech-neon border-t-transparent animate-spin mb-4"></div>
          <p className="text-tech-glow">Loading package details...</p>
        </div>
      </div>
    )
  }

  if (!packageData) {
    return (
      <div className="min-h-screen bg-tech-dark tech-grid p-4">
        <div className="container mx-auto max-w-md">
          <Button asChild variant="ghost" className="mb-6 text-tech-glow hover:text-tech-neon hover:bg-tech-dark/50">
            <Link href="/dashboard">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>

          <div className="text-center p-12 bg-tech-darker/80 backdrop-blur-sm rounded-lg border border-tech-indigo/30">
            <PackageIcon className="mx-auto h-16 w-16 text-tech-glow/30" />
            <p className="mt-6 text-lg font-medium text-tech-glow">Package not found</p>
            <p className="text-sm text-tech-glow/70 mt-2">
              The package you're looking for doesn't exist or is no longer available
            </p>
            <Button asChild className="mt-6 bg-gradient-to-r from-gradient-start to-gradient-end">
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (packageData.status !== "active") {
    return (
      <div className="min-h-screen bg-tech-dark tech-grid p-4">
        <div className="container mx-auto max-w-md">
          <Button asChild variant="ghost" className="mb-6 text-tech-glow hover:text-tech-neon hover:bg-tech-dark/50">
            <Link href={`/packages/${packageId}`}>
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back to Package Details
            </Link>
          </Button>

          <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-tech-glow">Cannot Initiate Return</CardTitle>
              <CardDescription className="text-tech-glow/70">This package is not in an active state</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-tech-glow">
                The current status of this package is <strong>{packageData.status}</strong>. Only packages with an
                "active" status can be returned.
              </p>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full bg-gradient-to-r from-gradient-start to-gradient-end">
                <Link href={`/packages/${packageId}`}>View Package Details</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-tech-dark tech-grid p-4">
      <div className="absolute inset-0 bg-gradient-radial from-tech-purple/10 via-transparent to-transparent opacity-50"></div>

      <div className="container mx-auto max-w-md relative z-10">
        <Button asChild variant="ghost" className="mb-6 text-tech-glow hover:text-tech-neon hover:bg-tech-dark/50">
          <Link href={`/packages/${packageId}`}>
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Package Details
          </Link>
        </Button>

        <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/10 via-tech-blue/5 to-transparent"></div>
          <CardHeader className="relative z-10">
            <CardTitle className="text-tech-glow flex items-center">
              <RefreshCw className="h-5 w-5 mr-2 text-brand-green" />
              Initiate Package Return
            </CardTitle>
            <CardDescription className="text-tech-glow/70">Return your package and earn SUI rewards</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {success ? (
              <div className="text-center py-6">
                <CheckCircle className="h-16 w-16 text-brand-green mx-auto mb-4" />
                <h3 className="text-xl font-medium text-white mb-2">Return Initiated!</h3>
                <p className="text-tech-glow">
                  Your return has been successfully initiated. You will be redirected shortly.
                </p>
                {transactionHash && (
                  <a
                    href={`https://explorer.sui.io/txblock/${transactionHash}?network=testnet`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block text-tech-neon hover:text-tech-cyan"
                  >
                    View Transaction on Explorer
                  </a>
                )}
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-white mb-2">Package Information</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-tech-glow/70">Name:</span>
                      <span className="text-sm font-medium text-tech-glow">{packageData.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-tech-glow/70">ID:</span>
                      <span className="text-sm font-medium text-tech-glow">{packageData.package_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-tech-glow/70">Material:</span>
                      <span className="text-sm font-medium text-tech-glow">{packageData.material || "N/A"}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-6 p-4 bg-tech-dark/50 rounded-lg border border-tech-indigo/30">
                  <h3 className="text-base font-medium text-white mb-2">Return Process</h3>
                  <ol className="space-y-2 text-sm text-tech-glow">
                    <li className="flex items-start">
                      <span className="bg-tech-indigo/20 text-tech-neon w-5 h-5 rounded-full flex items-center justify-center mr-2 mt-0.5">
                        1
                      </span>
                      <span>Initiate the return process by clicking the button below</span>
                    </li>
                    <li className="flex items-start">
                      <span className="bg-tech-indigo/20 text-tech-neon w-5 h-5 rounded-full flex items-center justify-center mr-2 mt-0.5">
                        2
                      </span>
                      <span>A carrier will pick up the package from your location</span>
                    </li>
                    <li className="flex items-start">
                      <span className="bg-tech-indigo/20 text-tech-neon w-5 h-5 rounded-full flex items-center justify-center mr-2 mt-0.5">
                        3
                      </span>
                      <span>Once picked up, you'll receive SUI tokens as a reward</span>
                    </li>
                  </ol>
                </div>

                <div className="p-4 bg-tech-dark/50 rounded-lg border border-brand-green/30 mb-6">
                  <div className="flex items-start">
                    <div className="bg-brand-green/20 p-2 rounded-full mr-3">
                      <CoinsIcon className="h-5 w-5 text-brand-green" />
                    </div>
                    <div>
                      <h4 className="text-white font-medium mb-1">Estimated Reward</h4>
                      <p className="text-tech-glow text-sm">
                        You'll receive approximately <span className="text-brand-green font-medium">25 SUI</span> tokens
                        when this package is picked up.
                      </p>
                    </div>
                  </div>
                </div>

                {!walletConnected && (
                  <Alert className="bg-tech-indigo/20 border-tech-indigo/30 mb-6">
                    <AlertCircleIcon className="h-4 w-4 text-tech-neon" />
                    <AlertTitle className="text-tech-glow">Wallet Required</AlertTitle>
                    <AlertDescription className="text-tech-glow/70">
                      You need to connect your Sui wallet to receive rewards.{" "}
                      <Link href="/wallet" className="text-tech-neon hover:text-tech-cyan">
                        Connect wallet
                      </Link>
                    </AlertDescription>
                  </Alert>
                )}

                {error && (
                  <Alert className="bg-destructive/20 border-destructive/30 mb-6">
                    <AlertCircleIcon className="h-4 w-4 text-destructive" />
                    <AlertTitle className="text-destructive">Error</AlertTitle>
                    <AlertDescription className="text-destructive/90">{error}</AlertDescription>
                  </Alert>
                )}
              </>
            )}
          </CardContent>
          <CardFooter className="relative z-10">
            <SuiPackageReturn
              packageId={packageId}
              packageName={packageData?.name || "Package"}
              rewardAmount={25}
              onSuccess={() => {
                // Show success message
                setTimeout(() => {
                  router.push(`/packages/${packageId}`)
                }, 3000)
              }}
            />
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
