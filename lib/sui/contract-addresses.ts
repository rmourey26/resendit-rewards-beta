import * as fs from "fs"
import * as path from "path"

// Default addresses for development
const DEFAULT_ADDRESSES = {
  PACKAGE_ID: "0x0", // Replace with your deployed package ID
  REGISTRY_ID: "0x0", // Replace with your registry object ID
  ADMIN_CAP_ID: "0x0", // Replace with your admin capability ID
  NETWORK: "testnet",
}

// Try to load contract addresses from file
let CONTRACT_ADDRESSES = DEFAULT_ADDRESSES

try {
  // Check if the file exists
  const filePath = path.join(process.cwd(), "lib/sui/contract-addresses.json")
  if (fs.existsSync(filePath)) {
    const fileContent = fs.readFileSync(filePath, "utf8")
    CONTRACT_ADDRESSES = JSON.parse(fileContent)
  }
} catch (error) {
  console.warn("Failed to load contract addresses:", error)
  console.warn("Using default addresses")
}

export default CONTRACT_ADDRESSES
