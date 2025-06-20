"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, ExternalLink, RefreshCw } from "lucide-react"
import { useSuiTransactions } from "@/services/sui-transaction-service"
import { useCurrentAccount } from "@mysten/dapp-kit"

interface Transaction {
  id: string
  transaction_hash: string
  created_at: string
  status: string
  sender: string
  gasPrice: number
  gasBudget: number
  type: string
}

export function SuiTransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { getTransactionHistory } = useSuiTransactions()
  const currentAccount = useCurrentAccount()

  const loadTransactions = async () => {
    if (!currentAccount?.address) {
      setError("No wallet connected")
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const txHistory = await getTransactionHistory(20)
      setTransactions(txHistory)
    } catch (err) {
      console.error("Error loading transactions:", err)
      setError(err instanceof Error ? err.message : "Failed to load transactions")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTransactions()
  }, [currentAccount?.address])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatGas = (gas: number) => {
    return (gas / 1_000_000_000).toFixed(4)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "failed":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
    }
  }

  if (!currentAccount?.address) {
    return (
      <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-tech-mint">Transaction History</CardTitle>
          <CardDescription className="text-tech-mint/70">
            Connect your wallet to view transaction history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-tech-mint/70">Please connect your Sui wallet to view transactions</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-tech-mint">Transaction History</CardTitle>
            <CardDescription className="text-tech-mint/70">Your recent Sui blockchain transactions</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={loadTransactions}
            disabled={loading}
            className="border-tech-green text-tech-mint hover:bg-tech-green/20"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading && transactions.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-tech-mint" />
            <span className="ml-2 text-tech-mint">Loading transactions...</span>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-400 mb-4">{error}</p>
            <Button
              variant="outline"
              onClick={loadTransactions}
              className="border-tech-green text-tech-mint hover:bg-tech-green/20"
            >
              Try Again
            </Button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-tech-mint/70">No transactions found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((tx) => (
              <div key={tx.id} className="border border-tech-green/20 rounded-lg p-4 bg-tech-dark/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(tx.status)}>{tx.status}</Badge>
                    <span className="text-sm text-tech-mint/70">{formatDate(tx.created_at)}</span>
                  </div>
                  <Button variant="ghost" size="sm" asChild className="text-tech-mint hover:text-tech-emerald">
                    <a
                      href={`https://suiscan.xyz/mainnet/tx/${tx.transaction_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
                <div className="text-sm text-tech-mint/70 space-y-1">
                  <div>
                    <span className="font-medium">Hash:</span>{" "}
                    <span className="font-mono text-xs">{tx.transaction_hash.slice(0, 20)}...</span>
                  </div>
                  <div>
                    <span className="font-medium">Gas Used:</span> {formatGas(tx.gasPrice)} SUI
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
