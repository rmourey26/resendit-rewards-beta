"use client"

import type { SuiClient, SuiTransactionResponse } from "@mysten/sui.js/client"
import { Transaction } from "@mysten/sui.js/transactions"
import { supabaseClient } from "@/lib/supabase/client"

// Contract addresses - these would be set after deployment
const CONTRACT_ADDRESSES = {
  PACKAGE_ID: "", // Replace with your deployed package ID
  REGISTRY_ID: "", // Replace with your registry object ID
  ADMIN_CAP_ID: "", // Replace with your admin capability ID
  NETWORK: "testnet",
}

// Try to load contract addresses if available
try {
  // We can't use fs in the browser, so we'll use environment variables
  CONTRACT_ADDRESSES.PACKAGE_ID = process.env.NEXT_PUBLIC_SUI_PACKAGE_ID || ""
  CONTRACT_ADDRESSES.REGISTRY_ID = process.env.NEXT_PUBLIC_SUI_REGISTRY_ID || ""
  CONTRACT_ADDRESSES.ADMIN_CAP_ID = process.env.NEXT_PUBLIC_SUI_ADMIN_CAP_ID || ""
  CONTRACT_ADDRESSES.NETWORK = process.env.NEXT_PUBLIC_SUI_NETWORK || "testnet"
} catch (error) {
  console.warn("Could not load contract addresses:", error)
}

// Status constants from the contract
export enum PackageStatus {
  ACTIVE = 0,
  PENDING_RETURN = 1,
  IN_TRANSIT_RETURN = 2,
  RETURNED = 3,
}

export interface PackageData {
  id: string
  packageId: string
  name: string
  status: PackageStatus
  owner: string
  reuseCount: number
  createdAt: number
  updatedAt: number
  rewardAmount: number
  metadata: string
}

export class SuiContractService {
  private client: SuiClient

  constructor(client: SuiClient) {
    this.client = client
  }

  /**
   * Create a new package in the registry
   */
  async createPackage(
    packageId: string,
    name: string,
    rewardAmount: number,
    metadata: Record<string, any>,
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const tx = new Transaction()

      // Convert metadata to bytes
      const metadataBytes = new TextEncoder().encode(JSON.stringify(metadata))

      // Call the create_package function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::create_package`,
        arguments: [
          tx.object(CONTRACT_ADDRESSES.ADMIN_CAP_ID), // Admin capability
          tx.object(CONTRACT_ADDRESSES.REGISTRY_ID), // Registry object
          tx.pure(Array.from(new TextEncoder().encode(packageId))), // package_id as bytes
          tx.pure(Array.from(new TextEncoder().encode(name))), // name as bytes
          tx.pure(rewardAmount * 1_000_000_000), // Convert SUI to MIST (1 SUI = 10^9 MIST)
          tx.pure(Array.from(metadataBytes)), // metadata as bytes
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Record in Supabase for easier querying
        await this.recordPackageInSupabase(packageId, name, rewardAmount, metadata, signer, result)

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error creating package:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Request a package return
   */
  async requestReturn(
    packageObjectId: string,
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const tx = new Transaction()

      // Call the request_return function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::request_return`,
        arguments: [
          tx.object(packageObjectId), // Package object
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Update status in Supabase
        await this.updatePackageStatusInSupabase(packageObjectId, PackageStatus.PENDING_RETURN)

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error requesting return:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Process a package return and pay reward
   */
  async processReturn(
    packageObjectId: string,
    recipientAddress: string,
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      // First, get the package to determine reward amount
      const packageData = await this.getPackage(packageObjectId)
      if (!packageData) {
        return {
          success: false,
          error: "Package not found",
        }
      }

      const tx = new Transaction()

      // Get coins to pay for the reward
      const [coin] = tx.splitCoins(tx.gas, [tx.pure(packageData.rewardAmount)])

      // Call the process_return function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::process_return`,
        arguments: [
          tx.object(packageObjectId), // Package object
          coin, // Payment
          tx.pure(recipientAddress), // Recipient address
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Update status in Supabase
        await this.updatePackageStatusInSupabase(packageObjectId, PackageStatus.IN_TRANSIT_RETURN)

        // Record the transaction
        await this.recordTransactionInSupabase(
          packageObjectId,
          recipientAddress,
          packageData.rewardAmount,
          result.digest,
        )

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error processing return:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Complete a package return
   */
  async completeReturn(
    packageObjectId: string,
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const tx = new Transaction()

      // Call the complete_return function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::complete_return`,
        arguments: [
          tx.object(packageObjectId), // Package object
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Update status in Supabase
        await this.updatePackageStatusInSupabase(packageObjectId, PackageStatus.RETURNED)

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error completing return:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Reactivate a returned package
   */
  async reactivatePackage(
    packageObjectId: string,
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const tx = new Transaction()

      // Call the reactivate_package function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::reactivate_package`,
        arguments: [
          tx.object(CONTRACT_ADDRESSES.ADMIN_CAP_ID), // Admin capability
          tx.object(packageObjectId), // Package object
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Update status in Supabase
        await this.updatePackageStatusInSupabase(packageObjectId, PackageStatus.ACTIVE)

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error reactivating package:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  // Add these batch operation methods to the SuiContractService class

  /**
   * Batch request returns for multiple packages
   */
  async batchRequestReturns(
    packageObjectIds: string[],
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const tx = new Transaction()

      // Add all package objects to the transaction
      const packageObjects = packageObjectIds.map((id) => tx.object(id))

      // Call the batch_request_returns function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::batch_request_returns`,
        arguments: [
          tx.makeMoveVec({ objects: packageObjects }), // Vector of package objects
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Update status in Supabase for all packages
        await Promise.all(
          packageObjectIds.map((id) => this.updatePackageStatusInSupabase(id, PackageStatus.PENDING_RETURN)),
        )

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error batch requesting returns:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Batch process returns for multiple packages
   */
  async batchProcessReturns(
    packageObjectIds: string[],
    recipientAddress: string,
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      // First, get all packages to determine total reward amount
      const packagePromises = packageObjectIds.map((id) => this.getPackage(id))
      const packages = await Promise.all(packagePromises)
      const validPackages = packages.filter(
        (p) => p !== null && p.status === PackageStatus.PENDING_RETURN,
      ) as PackageData[]

      if (validPackages.length === 0) {
        return {
          success: false,
          error: "No valid packages found for processing",
        }
      }

      // Calculate total reward amount
      const totalRewardAmount = validPackages.reduce((sum, pkg) => sum + pkg.rewardAmount, 0)

      const tx = new Transaction()

      // Add all package objects to the transaction
      const packageObjects = packageObjectIds.map((id) => tx.object(id))

      // Get coins to pay for the total reward
      const [coin] = tx.splitCoins(tx.gas, [tx.pure(totalRewardAmount)])

      // Call the batch_process_returns function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::batch_process_returns`,
        arguments: [
          tx.makeMoveVec({ objects: packageObjects }), // Vector of package objects
          coin, // Payment
          tx.pure(recipientAddress), // Recipient address
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Update status in Supabase for all packages
        await Promise.all(
          validPackages.map((pkg) => this.updatePackageStatusInSupabase(pkg.id, PackageStatus.IN_TRANSIT_RETURN)),
        )

        // Record transactions in Supabase
        await Promise.all(
          validPackages.map((pkg) =>
            this.recordTransactionInSupabase(pkg.id, recipientAddress, pkg.rewardAmount, result.digest),
          ),
        )

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error batch processing returns:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Batch complete returns for multiple packages
   */
  async batchCompleteReturns(
    packageObjectIds: string[],
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const tx = new Transaction()

      // Add all package objects to the transaction
      const packageObjects = packageObjectIds.map((id) => tx.object(id))

      // Call the batch_complete_returns function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::batch_complete_returns`,
        arguments: [
          tx.makeMoveVec({ objects: packageObjects }), // Vector of package objects
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Get packages that were actually in IN_TRANSIT_RETURN status
        const packagePromises = packageObjectIds.map((id) => this.getPackage(id))
        const packages = await Promise.all(packagePromises)
        const validPackages = packages.filter(
          (p) => p !== null && p.status === PackageStatus.IN_TRANSIT_RETURN,
        ) as PackageData[]

        // Update status in Supabase for valid packages
        await Promise.all(
          validPackages.map((pkg) => this.updatePackageStatusInSupabase(pkg.id, PackageStatus.RETURNED)),
        )

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error batch completing returns:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Batch reactivate packages
   */
  async batchReactivatePackages(
    packageObjectIds: string[],
    signer: string,
  ): Promise<{ success: boolean; transactionHash?: string; error?: string }> {
    try {
      const tx = new Transaction()

      // Add all package objects to the transaction
      const packageObjects = packageObjectIds.map((id) => tx.object(id))

      // Call the batch_reactivate_packages function
      tx.moveCall({
        target: `${CONTRACT_ADDRESSES.PACKAGE_ID}::package_registry::batch_reactivate_packages`,
        arguments: [
          tx.object(CONTRACT_ADDRESSES.ADMIN_CAP_ID), // Admin capability
          tx.makeMoveVec({ objects: packageObjects }), // Vector of package objects
        ],
      })

      // Execute the transaction
      const result = await this.client.signAndExecuteTransaction({
        signer,
        transaction: tx,
        options: {
          showEffects: true,
          showEvents: true,
        },
      })

      // Check if transaction was successful
      if (result.effects?.status.status === "success") {
        // Get packages that were actually in RETURNED status
        const packagePromises = packageObjectIds.map((id) => this.getPackage(id))
        const packages = await Promise.all(packagePromises)
        const validPackages = packages.filter((p) => p !== null && p.status === PackageStatus.RETURNED) as PackageData[]

        // Update status in Supabase for valid packages
        await Promise.all(validPackages.map((pkg) => this.updatePackageStatusInSupabase(pkg.id, PackageStatus.ACTIVE)))

        return {
          success: true,
          transactionHash: result.digest,
        }
      } else {
        return {
          success: false,
          error: `Transaction failed: ${result.effects?.status.error || "Unknown error"}`,
        }
      }
    } catch (error) {
      console.error("Error batch reactivating packages:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  /**
   * Get package data from the blockchain
   */
  async getPackage(packageObjectId: string): Promise<PackageData | null> {
    try {
      const result = await this.client.getObject({
        id: packageObjectId,
        options: {
          showContent: true,
        },
      })

      if (result.data?.content?.dataType !== "moveObject") {
        return null
      }

      const fields = result.data.content.fields as any

      return {
        id: packageObjectId,
        packageId: fields.package_id,
        name: fields.name,
        status: fields.status,
        owner: fields.owner,
        reuseCount: Number(fields.reuse_count),
        createdAt: Number(fields.created_at),
        updatedAt: Number(fields.updated_at),
        rewardAmount: Number(fields.reward_amount),
        metadata: this.decodeMetadata(fields.metadata),
      }
    } catch (error) {
      console.error("Error getting package:", error)
      return null
    }
  }

  /**
   * Get all packages for a user from Supabase
   */
  async getUserPackages(userId: string): Promise<any[]> {
    try {
      const { data } = await supabaseClient
        .from("reusable_packaging")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      return data || []
    } catch (error) {
      console.error("Error getting user packages:", error)
      return []
    }
  }

  /**
   * Helper to record package in Supabase
   */
  private async recordPackageInSupabase(
    packageId: string,
    name: string,
    rewardAmount: number,
    metadata: Record<string, any>,
    owner: string,
    txResult: SuiTransactionResponse,
  ): Promise<void> {
    try {
      // Extract the package object ID from the transaction events
      let packageObjectId = ""
      if (txResult.events) {
        for (const event of txResult.events) {
          if (event.type.includes("::package_registry::PackageCreated")) {
            packageObjectId = (event.parsedJson as any).object_id
            break
          }
        }
      }

      // Get user ID from Supabase
      const { data: userData } = await supabaseClient.auth.getUser()
      if (!userData.user) return

      // Insert into Supabase
      await supabaseClient.from("reusable_packaging").insert({
        id: packageId,
        name,
        package_id: packageId,
        blockchain_object_id: packageObjectId,
        status: "active",
        user_id: userData.user.id,
        owner_address: owner,
        reuse_count: 0,
        reward_amount: rewardAmount,
        metadata,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
    } catch (error) {
      console.error("Error recording package in Supabase:", error)
    }
  }

  /**
   * Helper to update package status in Supabase
   */
  private async updatePackageStatusInSupabase(packageObjectId: string, status: PackageStatus): Promise<void> {
    try {
      // Map blockchain status to Supabase status
      const statusMap: Record<PackageStatus, string> = {
        [PackageStatus.ACTIVE]: "active",
        [PackageStatus.PENDING_RETURN]: "pending_return",
        [PackageStatus.IN_TRANSIT_RETURN]: "in_transit_return",
        [PackageStatus.RETURNED]: "returned",
      }

      // Update in Supabase
      await supabaseClient
        .from("reusable_packaging")
        .update({
          status: statusMap[status],
          updated_at: new Date().toISOString(),
        })
        .eq("blockchain_object_id", packageObjectId)
    } catch (error) {
      console.error("Error updating package status in Supabase:", error)
    }
  }

  /**
   * Helper to record transaction in Supabase
   */
  private async recordTransactionInSupabase(
    packageObjectId: string,
    recipientAddress: string,
    amount: number,
    transactionHash: string,
  ): Promise<void> {
    try {
      // Get user ID from Supabase
      const { data: userData } = await supabaseClient.auth.getUser()
      if (!userData.user) return

      // Get package ID from Supabase
      const { data: packageData } = await supabaseClient
        .from("reusable_packaging")
        .select("id")
        .eq("blockchain_object_id", packageObjectId)
        .single()

      if (!packageData) return

      // Insert into Supabase
      await supabaseClient.from("sui_transactions").insert({
        package_id: packageData.id,
        user_id: userData.user.id,
        wallet_address: recipientAddress,
        amount: amount / 1_000_000_000, // Convert MIST to SUI
        transaction_hash: transactionHash,
        status: "completed",
        created_at: new Date().toISOString(),
      })
    } catch (error) {
      console.error("Error recording transaction in Supabase:", error)
    }
  }

  /**
   * Helper to decode metadata from bytes
   */
  private decodeMetadata(metadataBytes: number[]): string {
    try {
      const decoder = new TextDecoder()
      return decoder.decode(new Uint8Array(metadataBytes))
    } catch (error) {
      console.error("Error decoding metadata:", error)
      return "{}"
    }
  }
}

// Hook to use the contract service
import { useMemo } from "react"
import { useSuiClient } from "@mysten/dapp-kit"

export function useSuiContractService() {
  const client = useSuiClient()

  return useMemo(() => new SuiContractService(client), [client])
}
