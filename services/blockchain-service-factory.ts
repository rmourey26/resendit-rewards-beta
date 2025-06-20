import { suiBlockchain } from "./sui-blockchain-service"
import { mockBlockchain } from "./mock-blockchain-service"

// Determine if we're running on the server
const isServer = typeof window === "undefined"

// Export the appropriate blockchain service
export const blockchain = isServer ? mockBlockchain : suiBlockchain

// Export the types
export type { SuiTransaction } from "./sui-blockchain-service"
