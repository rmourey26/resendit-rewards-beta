/**
 * Format a Sui address for display
 */
export function formatAddress(address: string, length = 6): string {
  if (!address) return ""
  return `${address.slice(0, length)}...${address.slice(-length)}`
}

/**
 * Truncate address for display (alias for formatAddress for backward compatibility)
 */
export function truncateAddress(address: string): string {
  return formatAddress(address)
}

/**
 * Format a Sui amount for display
 */
export function formatAmount(amount: number | string): string {
  const num = typeof amount === "string" ? Number.parseFloat(amount) : amount
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  })
}

/**
 * Format a timestamp for display
 */
export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleString()
}

/**
 * Get explorer URL for a transaction
 */
export function getExplorerUrl(txHash: string, network = "testnet"): string {
  return `https://explorer.sui.io/txblock/${txHash}?network=${network}`
}

/**
 * Get explorer URL for an address
 */
export function getAddressExplorerUrl(address: string, network = "testnet"): string {
  return `https://explorer.sui.io/address/${address}?network=${network}`
}

/**
 * Get explorer URL for an object
 */
export function getObjectExplorerUrl(objectId: string, network = "testnet"): string {
  return `https://explorer.sui.io/object/${objectId}?network=${network}`
}
