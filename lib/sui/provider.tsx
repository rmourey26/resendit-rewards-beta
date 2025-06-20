"use client"

import type React from "react"

import { SuiClientProvider, WalletProvider } from "@mysten/dapp-kit"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { RPC_ENDPOINTS, DEFAULT_NETWORK } from "./graphql-client"

// Create a client
const queryClient = new QueryClient()

export function SuiProvider({ children }: { children: React.ReactNode }) {
  const networks = {
    mainnet: { url: RPC_ENDPOINTS.mainnet },
    testnet: { url: RPC_ENDPOINTS.testnet },
    devnet: { url: RPC_ENDPOINTS.devnet },
    localnet: { url: RPC_ENDPOINTS.localnet },
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider defaultNetwork={DEFAULT_NETWORK} networks={networks}>
        <WalletProvider autoConnect={true}>{children}</WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  )
}
