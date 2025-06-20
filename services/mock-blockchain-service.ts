import { supabaseClient } from "@/app/api/supabase/client"

export class MockBlockchainService {
  private keypair: { address: string | null } | null = null

  connectWithPrivateKey(privateKey: string): boolean {
    try {
      // Simulate connecting with a private key
      this.keypair = { address: `0x${Math.random().toString(16).substring(2, 42)}` }
      return true
    } catch (error) {
      console.error("Error connecting with private key:", error)
      return false
    }
  }

  async getAddress(): Promise<string | null> {
    if (!this.keypair) return null
    return this.keypair.address
  }

  async getBalance(address?: string): Promise<{ totalBalance: bigint; coinObjects: any[] }> {
    // Return a mock balance
    return {
      totalBalance: BigInt(25000000000), // 25 SUI
      coinObjects: [],
    }
  }

  async processPackageReturnPayment(
    packageId: string,
    amount: number,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const walletAddress = await this.getAddress()
      if (!walletAddress) {
        throw new Error("Could not get wallet address")
      }

      // Simulate a successful transaction
      const transactionHash = `0x${Math.random().toString(16).substring(2, 42)}`

      // Record the transaction in our database
      const { data: userData } = await supabaseClient.auth.getUser()
      if (userData.user) {
        await supabaseClient.from("sui_transactions").insert({
          package_id: packageId,
          user_id: userData.user.id,
          wallet_address: walletAddress,
          amount: amount,
          transaction_hash: transactionHash,
          status: "completed",
        })

        // Update the package status
        await supabaseClient
          .from("reusable_packaging")
          .update({ status: "in_transit_return", updated_at: new Date().toISOString() })
          .eq("id", packageId)
      }

      return {
        success: true,
        transactionHash,
      }
    } catch (error) {
      console.error("Error processing payment:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async getTransactionHistory(address?: string): Promise<any[]> {
    try {
      // First try to get from our database for a better UX
      const { data: userData } = await supabaseClient.auth.getUser()
      if (userData.user) {
        const { data } = await supabaseClient
          .from("sui_transactions")
          .select("*")
          .eq("user_id", userData.user.id)
          .order("created_at", { ascending: false })

        if (data && data.length > 0) {
          return data
        }
      }

      // Return mock data
      return [
        {
          id: "1",
          transaction_hash: `0x${Math.random().toString(16).substring(2, 42)}`,
          created_at: new Date().toISOString(),
          status: "completed",
          package_id: "PKG-001",
          amount: 25,
        },
        {
          id: "2",
          transaction_hash: `0x${Math.random().toString(16).substring(2, 42)}`,
          created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          status: "completed",
          package_id: "PKG-002",
          amount: 30,
        },
      ]
    } catch (error) {
      console.error("Error getting transaction history:", error)
      return []
    }
  }

  createWallet(): { address: string; privateKey: string } {
    // Generate a random address and private key
    const address = `0x${Math.random().toString(16).substring(2, 42)}`
    const privateKey = Math.random().toString(16).substring(2, 66)

    return { address, privateKey }
  }

  importWallet(privateKey: string): { success: boolean; address?: string; error?: string } {
    try {
      // Simulate importing a wallet
      const address = `0x${Math.random().toString(16).substring(2, 42)}`
      return { success: true, address }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Invalid private key",
      }
    }
  }
}

// Create a singleton instance
export const mockBlockchain = new MockBlockchainService()
