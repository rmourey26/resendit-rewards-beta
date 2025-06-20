import { SuiClient } from "@mysten/sui.js/client"

// RPC endpoints
export const RPC_ENDPOINTS = {
  mainnet: "https://fullnode.mainnet.sui.io",
  testnet: "https://fullnode.testnet.sui.io",
  devnet: "https://fullnode.devnet.sui.io",
  localnet: "http://127.0.0.1:9000",
}

// Default to testnet for development
export const DEFAULT_NETWORK = "testnet"

// Create a Sui client
export function createSuiClient(network: keyof typeof RPC_ENDPOINTS = DEFAULT_NETWORK): SuiClient {
  return new SuiClient({ url: RPC_ENDPOINTS[network] })
}

// Export a default client instance
export const suiClient = createSuiClient()

// Helper functions for common queries using RPC client
export class SuiQueryService {
  private client: SuiClient

  constructor(client: SuiClient = suiClient) {
    this.client = client
  }

  // Get objects owned by address
  async getOwnedObjects(
    address: string,
    options?: {
      filter?: any
      limit?: number
      cursor?: string
    },
  ) {
    try {
      return await this.client.getOwnedObjects({
        owner: address,
        ...options,
      })
    } catch (error) {
      console.error("Error getting owned objects:", error)
      return { data: [], hasNextPage: false }
    }
  }

  // Get object details
  async getObject(objectId: string) {
    try {
      return await this.client.getObject({
        id: objectId,
        options: {
          showContent: true,
          showOwner: true,
          showType: true,
        },
      })
    } catch (error) {
      console.error("Error getting object:", error)
      return null
    }
  }

  // Get transaction details
  async getTransaction(digest: string) {
    try {
      return await this.client.getTransactionBlock({
        digest,
        options: {
          showEffects: true,
          showEvents: true,
          showInput: true,
          showObjectChanges: true,
        },
      })
    } catch (error) {
      console.error("Error getting transaction:", error)
      return null
    }
  }

  // Get transactions for address
  async getTransactions(
    address: string,
    options?: {
      limit?: number
      cursor?: string
    },
  ) {
    try {
      return await this.client.queryTransactionBlocks({
        filter: {
          FromAddress: address,
        },
        ...options,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })
    } catch (error) {
      console.error("Error getting transactions:", error)
      return { data: [], hasNextPage: false }
    }
  }

  // Get balance for address
  async getBalance(address: string, coinType?: string) {
    try {
      return await this.client.getBalance({
        owner: address,
        coinType: coinType || "0x2::sui::SUI",
      })
    } catch (error) {
      console.error("Error getting balance:", error)
      return { totalBalance: "0", coinType: coinType || "0x2::sui::SUI", coinObjectCount: 0 }
    }
  }

  // Get all balances for address
  async getAllBalances(address: string) {
    try {
      return await this.client.getAllBalances({
        owner: address,
      })
    } catch (error) {
      console.error("Error getting all balances:", error)
      return []
    }
  }
}

// Export a default query service instance
export const suiQueryService = new SuiQueryService()
