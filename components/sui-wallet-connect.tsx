"use client"

import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useEffect, useState } from "react"
import { truncateAddress } from "@/lib/sui/utils"

export function SuiWalletConnect() {
  const currentAccount = useCurrentAccount()
  const [balance, setBalance] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchBalance = async () => {
      if (!currentAccount) {
        setBalance(null)
        return
      }

      setIsLoading(true)
      try {
        // In a real app, you would fetch the balance from the blockchain
        // For now, we'll just simulate it
        await new Promise((resolve) => setTimeout(resolve, 500))
        setBalance("1.234")
      } catch (error) {
        console.error("Error fetching balance:", error)
        setBalance("Error")
      } finally {
        setIsLoading(false)
      }
    }

    fetchBalance()
  }, [currentAccount])

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sui Wallet</CardTitle>
        <CardDescription>Connect your Sui wallet to interact with the blockchain</CardDescription>
      </CardHeader>
      <CardContent>
        {currentAccount ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Connected Address:</span>
              <span className="font-mono text-sm">{truncateAddress(currentAccount.address)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Balance:</span>
              <span className="font-mono text-sm">
                {isLoading ? "Loading..." : balance ? `${balance} SUI` : "Unknown"}
              </span>
            </div>
            <ConnectButton className="w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Connect your wallet to view your balance and interact with the blockchain.
            </p>
            <ConnectButton className="w-full" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
