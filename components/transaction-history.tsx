"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CoinsIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getTransactions, type Transaction } from "@/services/blockchain-service"

interface TransactionHistoryProps {
  userId: string
}

export function TransactionHistory({ userId }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true)
      try {
        const data = await getTransactions(userId)
        setTransactions(data)
        setError(null)
      } catch (err) {
        console.error("Error fetching transactions:", err)
        setError("Failed to load transactions. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [userId])

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="w-12 h-12 rounded-full border-4 border-tech-neon border-t-transparent animate-spin mx-auto mb-4"></div>
        <p className="text-tech-glow">Loading transactions...</p>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="text-center p-12">
          <CoinsIcon className="mx-auto h-16 w-16 text-tech-glow/30" />
          <p className="mt-6 text-lg font-medium text-tech-glow">Error Loading Transactions</p>
          <p className="text-sm text-tech-glow/70 mt-2">{error}</p>
          <Button
            className="mt-6 bg-gradient-to-r from-gradient-start to-gradient-end"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (transactions.length === 0) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="text-center p-12">
          <CoinsIcon className="mx-auto h-16 w-16 text-tech-glow/30" />
          <p className="mt-6 text-lg font-medium text-tech-glow">No transactions found</p>
          <p className="text-sm text-tech-glow/70">You haven't received any rewards yet</p>
          <p className="text-xs text-tech-glow/50 mt-4">
            Try logging in with a different test user account to see transactions
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-tech-glow">Transaction History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-4 border border-tech-indigo/30 rounded-lg bg-tech-dark/50 backdrop-blur-sm hover:bg-tech-indigo/10 transition-colors"
            >
              <div>
                <div className="font-medium text-white">{transaction.amount} SUI</div>
                <div className="text-sm text-tech-glow/70">Package: {transaction.package_id.substring(0, 8)}...</div>
                <div className="text-xs text-tech-glow/50">{new Date(transaction.created_at).toLocaleString()}</div>
              </div>
              <div className="flex flex-col items-end">
                <Badge className="bg-gradient-to-r from-tech-green to-tech-cyan text-white mb-2">
                  {transaction.status}
                </Badge>
                <a
                  href={`https://explorer.sui.io/txblock/${transaction.transaction_hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-tech-neon hover:text-tech-cyan transition-colors"
                >
                  View on Explorer
                </a>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
