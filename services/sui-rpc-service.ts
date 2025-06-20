"use client"

import type { SuiClient } from "@mysten/sui.js/client"
import { suiClient } from "@/lib/sui/graphql-client"

export class SuiRpcService {
  private client: SuiClient

  constructor(client: SuiClient = suiClient) {
    this.client = client
  }

  /**
   * Get package objects for a user
   */
  async getUserPackageObjects(userAddress: string) {
    try {
      const result = await this.client.getOwnedObjects({
        owner: userAddress,
        filter: {
          StructType: `${process.env.NEXT_PUBLIC_SUI_PACKAGE_ID}::package_registry::Package`,
        },
        options: {
          showContent: true,
          showOwner: true,
          showType: true,
        },
      })

      return result.data || []
    } catch (error) {
      console.error("Error getting user package objects:", error)
      return []
    }
  }

  /**
   * Get transaction history for a user
   */
  async getUserTransactionHistory(userAddress: string, limit = 20, cursor?: string) {
    try {
      const result = await this.client.queryTransactionBlocks({
        filter: {
          FromAddress: userAddress,
        },
        limit,
        cursor,
        options: {
          showEffects: true,
          showEvents: true,
          showInput: true,
          showObjectChanges: true,
        },
      })

      return {
        transactions: result.data || [],
        hasNextPage: result.hasNextPage,
        nextCursor: result.nextCursor,
      }
    } catch (error) {
      console.error("Error getting transaction history:", error)
      return {
        transactions: [],
        hasNextPage: false,
        nextCursor: null,
      }
    }
  }

  /**
   * Get SUI balance for address
   */
  async getSuiBalance(address: string) {
    try {
      const balance = await this.client.getBalance({
        owner: address,
        coinType: "0x2::sui::SUI",
      })

      return {
        balance: balance.totalBalance,
        formatted: (Number.parseInt(balance.totalBalance) / 1_000_000_000).toFixed(4),
      }
    } catch (error) {
      console.error("Error getting SUI balance:", error)
      return {
        balance: "0",
        formatted: "0.0000",
      }
    }
  }

  /**
   * Get object details by ID
   */
  async getObjectDetails(objectId: string) {
    try {
      const result = await this.client.getObject({
        id: objectId,
        options: {
          showContent: true,
          showOwner: true,
          showType: true,
          showPreviousTransaction: true,
        },
      })

      return result.data
    } catch (error) {
      console.error("Error getting object details:", error)
      return null
    }
  }

  /**
   * Get transaction details by digest
   */
  async getTransactionDetails(digest: string) {
    try {
      const result = await this.client.getTransactionBlock({
        digest,
        options: {
          showEffects: true,
          showEvents: true,
          showInput: true,
          showObjectChanges: true,
          showBalanceChanges: true,
        },
      })

      return result
    } catch (error) {
      console.error("Error getting transaction details:", error)
      return null
    }
  }

  /**
   * Search for objects by type
   */
  async getObjectsByType(packageId: string, structName: string, limit = 50) {
    try {
      const result = await this.client.getOwnedObjects({
        owner: packageId,
        filter: {
          StructType: `${packageId}::${structName}`,
        },
        limit,
        options: {
          showContent: true,
          showOwner: true,
          showType: true,
        },
      })

      return result.data || []
    } catch (error) {
      console.error("Error getting objects by type:", error)
      return []
    }
  }
}

// Export a default instance
export const suiRpcService = new SuiRpcService()

// Hook for React components
import { useMemo } from "react"
import { useSuiClient } from "@mysten/dapp-kit"

export function useSuiRpcService() {
  const client = useSuiClient()

  return useMemo(() => new SuiRpcService(client), [client])
}
