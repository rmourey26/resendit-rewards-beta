"use client"

import type React from "react"

import { useState } from "react"
import { useCurrentAccount } from "@mysten/dapp-kit"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSuiContractService } from "@/services/sui-contract-service"
import { getExplorerUrl } from "@/lib/sui/utils"

export function PackageContractInteraction() {
  const currentAccount = useCurrentAccount()
  const contractService = useSuiContractService()
  const [packageId, setPackageId] = useState("")
  const [packageName, setPackageName] = useState("")
  const [rewardAmount, setRewardAmount] = useState("0.1")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    transactionHash?: string
    error?: string
  } | null>(null)

  const handleCreatePackage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentAccount) return

    setIsLoading(true)
    setResult(null)

    try {
      // Create metadata
      const metadata = {
        description: "A reusable package for sustainable shipping",
        dimensions: { width: 10, height: 10, depth: 5 },
        material: "Recycled plastic",
        weight: 0.5,
      }

      // Call contract service
      const result = await contractService.createPackage(
        packageId,
        packageName,
        Number.parseFloat(rewardAmount),
        metadata,
        currentAccount.address,
      )

      setResult(result)
    } catch (error) {
      console.error("Error creating package:", error)
      setResult({
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create Package on Blockchain</CardTitle>
        <CardDescription>Register a new reusable package on the Sui blockchain</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleCreatePackage} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="packageId">Package ID</Label>
            <Input
              id="packageId"
              placeholder="Enter a unique package ID"
              value={packageId}
              onChange={(e) => setPackageId(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="packageName">Package Name</Label>
            <Input
              id="packageName"
              placeholder="Enter package name"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rewardAmount">Reward Amount (SUI)</Label>
            <Input
              id="rewardAmount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Enter reward amount in SUI"
              value={rewardAmount}
              onChange={(e) => setRewardAmount(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading || !currentAccount}>
            {isLoading ? "Creating..." : "Create Package"}
          </Button>
        </form>
      </CardContent>
      {result && (
        <CardFooter className="flex flex-col items-start">
          <div className={`text-sm ${result.success ? "text-green-600" : "text-red-600"}`}>
            {result.success ? "Package created successfully!" : `Error: ${result.error}`}
          </div>
          {result.transactionHash && (
            <a
              href={getExplorerUrl(result.transactionHash)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:underline mt-2"
            >
              View transaction in explorer
            </a>
          )}
        </CardFooter>
      )}
    </Card>
  )
}
