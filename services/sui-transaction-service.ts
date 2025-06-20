"use client"

import { Transaction } from "@mysten/sui/transactions"
import { useSuiClient, useCurrentAccount } from "@mysten/dapp-kit"

export function useSuiTransactions() {
  const client = useSuiClient()
  const currentAccount = useCurrentAccount()

  // Get transaction history using RPC client
  const getTransactionHistory = async (limit = 10) => {
    if (!currentAccount?.address) {
      throw new Error("No wallet connected")
    }

    try {
      // Get transactions for the current account
      const transactions = await client.queryTransactionBlocks({
        filter: {
          FromAddress: currentAccount.address,
        },
        limit,
        order: "descending",
        options: {
          showEffects: true,
          showInput: true,
          showEvents: true,
          showObjectChanges: true,
        },
      })

      return transactions.data.map((tx) => ({
        id: tx.digest,
        transaction_hash: tx.digest,
        created_at: new Date(Number(tx.timestampMs || 0)).toISOString(),
        status: tx.effects?.status?.status === "success" ? "completed" : "failed",
        sender: tx.transaction?.data?.sender || currentAccount.address,
        gasPrice: tx.effects?.gasUsed?.computationCost || 0,
        gasBudget: tx.effects?.gasUsed?.storageCost || 0,
        type: "transaction",
      }))
    } catch (error) {
      console.error("Error fetching transaction history:", error)
      throw error
    }
  }

  // Process a payment for returning a package
  const processPackageReturnPayment = async (packageId: string, amount: number, recipientAddress: string) => {
    if (!currentAccount?.address) {
      throw new Error("No wallet connected")
    }

    try {
      // Create a new transaction
      const tx = new Transaction()

      // Split the coin and send to recipient
      const [coin] = tx.splitCoins(tx.gas, [tx.pure(amount * 1_000_000_000)])
      tx.transferObjects([coin], tx.pure(recipientAddress))

      // Sign and execute the transaction
      const result = await client.signAndExecuteTransaction({
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      return {
        success: true,
        transactionHash: result.digest,
        status: result.effects?.status?.status === "success" ? "completed" : "failed",
      }
    } catch (error) {
      console.error("Error processing payment:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  return {
    getTransactionHistory,
    processPackageReturnPayment,
  }
}
