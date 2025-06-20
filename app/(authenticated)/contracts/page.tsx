"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ChevronLeft } from "lucide-react"
import Link from "next/link"
import { useCurrentAccount } from "@mysten/dapp-kit"
import { SuiWalletConnect } from "@/components/sui-wallet-connect"

export default function ContractsPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const account = useCurrentAccount()

  const handleCreatePackage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    try {
      const formData = new FormData(e.currentTarget)
      const packageId = formData.get("packageId") as string
      const packageName = formData.get("packageName") as string
      const rewardAmount = Number.parseFloat(formData.get("rewardAmount") as string)

      // Here you would call your contract service to create a package
      // For now, we'll just simulate a successful response
      setTimeout(() => {
        setResult({
          success: true,
          message: `Package ${packageId} created successfully!`,
          txHash: "0x" + Math.random().toString(16).substring(2, 10),
        })
        setLoading(false)
      }, 1500)
    } catch (error) {
      console.error("Error creating package:", error)
      setResult({
        success: false,
        message: "Failed to create package. See console for details.",
      })
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Button asChild variant="outline" className="mb-6">
        <Link href="/dashboard">
          <ChevronLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>
      </Button>

      <h1 className="text-3xl font-bold mb-6">Smart Contract Interaction</h1>

      {!account ? (
        <Card>
          <CardHeader>
            <CardTitle>Connect Your Wallet</CardTitle>
            <CardDescription>You need to connect your wallet to interact with smart contracts.</CardDescription>
          </CardHeader>
          <CardContent>
            <SuiWalletConnect />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Create Package</CardTitle>
              <CardDescription>Create a new package on the blockchain.</CardDescription>
            </CardHeader>
            <form onSubmit={handleCreatePackage}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="packageId">Package ID</Label>
                  <Input id="packageId" name="packageId" placeholder="PKG-12345" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="packageName">Package Name</Label>
                  <Input id="packageName" name="packageName" placeholder="Reusable Container" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rewardAmount">Reward Amount (SUI)</Label>
                  <Input
                    id="rewardAmount"
                    name="rewardAmount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.1"
                    required
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Package"}
                </Button>
              </CardFooter>
            </form>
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
