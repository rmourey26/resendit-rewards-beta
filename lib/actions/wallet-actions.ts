"use server"

import { blockchain } from "@/services/blockchain-service-factory"
import type { SuiTransaction } from "@/services/sui-blockchain-service"

export async function getWalletData() {
  try {
    // Try to get wallet address
    let walletAddress: string | null = null
    let balance: string | null = null
    let transactions: SuiTransaction[] = []

    try {
      walletAddress = await blockchain.getAddress()

      if (walletAddress) {
        // Fetch balance
        const { totalBalance } = await blockchain.getBalance(walletAddress)
        const suiBalance = Number(totalBalance) / 1_000_000_000
        balance = suiBalance.toFixed(2)

        // Fetch transactions
        transactions = await blockchain.getTransactionHistory(walletAddress)
      }
    } catch (error) {
      console.error("Error fetching wallet data:", error)
      // Continue with null values - wallet not connected
    }

    return {
      walletAddress,
      balance,
      transactions,
    }
  } catch (error) {
    console.error("Error in getWalletData:", error)
    return {
      walletAddress: null,
      balance: null,
      transactions: [],
    }
  }
}
