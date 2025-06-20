"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"
import { useCurrentAccount } from "@mysten/dapp-kit"
import { SuiWalletConnect } from "@/components/sui-wallet-connect"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

// Mock data for packages
const mockPackages = [
  { id: "PKG-001", name: "Reusable Container A", status: "active" },
  { id: "PKG-002", name: "Reusable Container B", status: "active" },
  { id: "PKG-003", name: "Reusable Container C", status: "pending_return" },
  { id: "PKG-004", name: "Reusable Container D", status: "pending_return" },
  { id: "PKG-005", name: "Reusable Container E", status: "in_transit" },
]

export default function BatchOperationsPage() {
  const [selectedPackages, setSelectedPackages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const account = useCurrentAccount()

  const handleCheckboxChange = (packageId: string) => {
    setSelectedPackages((prev) =>
      prev.includes(packageId) ? prev.filter((id) => id !== packageId) : [...prev, packageId],
    )
  }

  const handleBatchOperation = (operation: string) => {
    if (selectedPackages.length === 0) return

    setLoading(true)

    // Simulate batch operation
    setTimeout(() => {
      setResult({
        success: true,
        message: `${operation} completed for ${selectedPackages.length} packages`,
        txHash: "0x" + Math.random().toString(16).substring(2, 10),
      })
      setLoading(false)
    }, 1500)
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Button asChild variant="outline" className="mb-6">
        <Link href="/dashboard">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>
      </Button>

      <h1 className="text-3xl font-bold mb-6">Batch Operations</h1>

      {!account ? (
        <Card>
          <CardHeader>
            <CardTitle>Connect Your Wallet</CardTitle>
            <CardDescription>You need to connect your wallet to perform batch operations.</CardDescription>
          </CardHeader>
          <CardContent>
            <SuiWalletConnect />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Select Packages</CardTitle>
              <CardDescription>Select packages to perform batch operations.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockPackages.map((pkg) => (
                  <div key={pkg.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={pkg.id}
                      checked={selectedPackages.includes(pkg.id)}
                      onCheckedChange={() => handleCheckboxChange(pkg.id)}
                    />
                    <Label htmlFor={pkg.id} className="flex-1">
                      {pkg.name} ({pkg.id}) - {pkg.status}
                    </Label>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Button
                  onClick={() => handleBatchOperation("Request Returns")}
                  disabled={loading || selectedPackages.length === 0}
                >
                  Request Returns
                </Button>
                <Button
                  onClick={() => handleBatchOperation("Process Returns")}
                  disabled={loading || selectedPackages.length === 0}
                >
                  Process Returns
                </Button>
                <Button
                  onClick={() => handleBatchOperation("Complete Returns")}
                  disabled={loading || selectedPackages.length === 0}
                >
                  Complete Returns
                </Button>
                <Button
                  onClick={() => handleBatchOperation("Reactivate Packages")}
                  disabled={loading || selectedPackages.length === 0}
                >
                  Reactivate Packages
                </Button>
              </div>
            </CardContent>
          </Card>

          {result && (
            <Card className={result.success ? "border-green-500" : "border-red-500"}>
              <CardHeader>
                <CardTitle>{result.success ? "Success" : "Error"}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{result.message}</p>
                {result.txHash && (
                  <p className="mt-2">
                    Transaction Hash:{" "}
                    <a
                      href={`https://explorer.sui.io/txblock/${result.txHash}?network=testnet`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:underline"
                    >
                      {result.txHash}
                    </a>
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
