"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { RefreshCw, AlertCircle, CheckCircle } from "lucide-react"
import { useCurrentAccount } from "@mysten/dapp-kit"
import { useSuiTransactions } from "@/services/sui-transaction-service"
import { getExplorerUrl } from "@/lib/sui/utils"
import Link from "next/link"

interface SuiPackageReturnProps {
  packageId: string
  packageName: string
  rewardAmount: number
  onSuccess?: () => void
}

export function SuiPackageReturn({ packageId, packageName, rewardAmount, onSuccess }: SuiPackageReturnProps) {
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [transactionHash, setTransactionHash] = useState<string | null>(null)
  const currentAccount = useCurrentAccount()
  const { processPackageReturnPayment } = useSuiTransactions()

  const handleInitiateReturn = async () => {
    if (!currentAccount) {
      setError("Please connect your wallet first")
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      // Process the payment using the Sui SDK
      const result = await processPackageReturnPayment(packageId, rewardAmount, currentAccount.address)

      if (result.success) {
        setSuccess(true)
        setTransactionHash(result.transactionHash)
        onSuccess?.()
      } else {
        setError(result.error || "Failed to process transaction")
      }
    } catch (error) {
      console.error("Error initiating return:", error)
      setError(error instanceof Error ? error.message : "An unknown error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  if (!currentAccount) {
    return (
      <Alert className="bg-tech-indigo/20 border-tech-indigo/30 mb-6">
        <AlertCircle className="h-4 w-4 text-tech-neon" />
        <AlertTitle className="text-tech-glow">Wallet Required</AlertTitle>
        <AlertDescription className="text-tech-glow/70">
          You need to connect your Sui wallet to receive rewards.{" "}
          <Link href="/wallet" className="text-tech-neon hover:text-tech-cyan">
            Connect wallet
          </Link>
        </AlertDescription>
      </Alert>
    )
  }

  if (success) {
    return (
      <div className="text-center py-6">
        <CheckCircle className="h-16 w-16 text-brand-green mx-auto mb-4" />
        <h3 className="text-xl font-medium text-white mb-2">Return Initiated!</h3>
        <p className="text-tech-glow mb-4">Your return has been successfully initiated for {packageName}.</p>
        {transactionHash && (
          <a
            href={getExplorerUrl(transactionHash)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-tech-neon hover:text-tech-cyan"
          >
            View Transaction on Explorer
          </a>
        )}
      </div>
    )
  }

  return (
    <>
      {error && (
        <Alert className="bg-destructive/20 border-destructive/30 mb-6">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <AlertTitle className="text-destructive">Error</AlertTitle>
          <AlertDescription className="text-destructive/90">{error}</AlertDescription>
        </Alert>
      )}

      <Button
        className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
        onClick={handleInitiateReturn}
        disabled={submitting}
      >
        {submitting ? (
          <>
            <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></div>
            Processing...
          </>
        ) : (
          <>
            <RefreshCw className="mr-2 h-4 w-4" /> Initiate Return
          </>
        )}
      </Button>
    </>
  )
}
