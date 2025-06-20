"use client"

import { useSuiClient as useOriginalSuiClient, useCurrentAccount } from "@mysten/dapp-kit"
import { useQuery } from "@tanstack/react-query"
import { SUI_CLOCK_OBJECT_ID } from "@mysten/sui.js/utils"
import { createSuiClient } from "./graphql-client"

// Re-export the original useSuiClient from @mysten/dapp-kit
export { useCurrentAccount, useOriginalSuiClient as useSuiClient }

// GraphQL query to get account details (using standard RPC now)
export function useSuiClientHelpers() {
  const client = useOriginalSuiClient()
  const currentAccount = useCurrentAccount()
  const rpcClient = createSuiClient()

  // Get system time from the Sui clock
  const { data: systemTime } = useQuery({
    queryKey: ["systemTime"],
    queryFn: async () => {
      const { data } = await client.getObject({
        id: SUI_CLOCK_OBJECT_ID,
        options: {
          showContent: true,
        },
      })
      return data
    },
    enabled: !!client,
  })

  // Get account details using RPC
  const { data: accountData, isLoading: isLoadingAccount } = useQuery({
    queryKey: ["accountData", currentAccount?.address],
    queryFn: async () => {
      if (!currentAccount?.address) return null

      const objects = await client.getOwnedObjects({
        owner: currentAccount.address,
        options: {
          showContent: true,
        },
      })

      const balance = await client.getBalance({
        owner: currentAccount.address,
        coinType: "0x2::sui::SUI",
      })

      return {
        address: {
          address: currentAccount.address,
          balance: {
            coinType: "0x2::sui::SUI",
            totalBalance: balance.data.totalBalance,
          },
          objects: {
            edges: objects.data.map((obj) => ({
              node: {
                address: obj.data?.objectId,
                digest: obj.data?.digest,
                version: obj.data?.version,
              },
            })),
          },
        },
      }
    },
    enabled: !!currentAccount?.address && !!client,
  })

  // Get SUI balance
  const getSuiBalance = async (address: string) => {
    const { data } = await client.getBalance({
      owner: address,
      coinType: "0x2::sui::SUI",
    })

    return BigInt(data.totalBalance)
  }

  return {
    client,
    currentAccount,
    systemTime,
    accountData,
    isLoadingAccount,
    getSuiBalance,
    rpcClient,
  }
}
