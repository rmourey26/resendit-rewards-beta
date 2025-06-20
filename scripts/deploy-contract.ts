/**
 * This script helps deploy the Move smart contract to the Sui blockchain
 *
 * To run this script:
 * 1. Install ts-node: npm install -g ts-node
 * 2. Run: ts-node scripts/deploy-contract.ts
 */

import { SuiClient, getFullnodeUrl } from "@mysten/sui.js/client"
import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519"
import { Transaction } from "@mysten/sui.js/transactions"
import { execSync } from "child_process"
import * as fs from "fs"
import * as path from "path"
import { fromB64, fromHEX } from "@mysten/sui.js/utils"

// Configuration
const NETWORK = "testnet" // Options: "mainnet", "testnet", "devnet", "localnet"
const PRIVATE_KEY = process.env.SUI_PRIVATE_KEY // Set your private key as an environment variable

// Paths
const CONTRACT_DIR = path.join(__dirname, "../contracts")
const BUILD_PATH = path.join(__dirname, "../build")

// Helper function to properly format the private key
function formatPrivateKey(privateKey: string): Uint8Array {
  if (!privateKey) {
    throw new Error("Private key is empty or undefined")
  }

  console.log(`Private key length: ${privateKey.length}`)
  console.log(`First few characters: ${privateKey.substring(0, 5)}...`)

  // Try to detect the format of the private key
  // Check if it's a base64 string
  const isBase64 = /^[A-Za-z0-9+/=]+$/.test(privateKey) && privateKey.length % 4 === 0

  // Check if it's a hex string (with or without 0x prefix)
  const hexPrivateKey = privateKey.startsWith("0x") ? privateKey.slice(2) : privateKey
  const isHex = /^[0-9a-fA-F]+$/.test(hexPrivateKey)

  console.log(`Detected format: ${isBase64 ? "base64" : isHex ? "hex" : "unknown"}`)

  try {
    let keyBytes: Uint8Array

    if (isBase64) {
      // Try base64 format
      keyBytes = fromB64(privateKey)
    } else if (isHex) {
      // Try hex format
      keyBytes = fromHEX(hexPrivateKey)
    } else {
      // If we can't determine the format, try both
      try {
        keyBytes = fromHEX(hexPrivateKey)
      } catch (hexError) {
        try {
          keyBytes = fromB64(privateKey)
        } catch (b64Error) {
          throw new Error("Private key is not in a recognized format. Please provide a valid hex or base64 string.")
        }
      }
    }

    console.log(`Decoded key length: ${keyBytes.length} bytes`)

    // Handle the case where the key is 33 bytes (likely has a version byte)
    if (keyBytes.length === 33) {
      console.log("Detected 33-byte key, removing first byte (likely version byte)")
      // Create a new Uint8Array without the first byte
      const actualKey = new Uint8Array(32)
      for (let i = 0; i < 32; i++) {
        actualKey[i] = keyBytes[i + 1]
      }
      return actualKey
    }

    return keyBytes
  } catch (error) {
    console.error("Error converting private key:", error)
    throw new Error(`Failed to convert private key: ${error.message}`)
  }
}

async function main() {
  if (!PRIVATE_KEY) {
    console.error("Please set SUI_PRIVATE_KEY environment variable")
    process.exit(1)
  }

  try {
    console.log("Formatting private key...")
    const privateKeyBytes = formatPrivateKey(PRIVATE_KEY)
    console.log(`Private key formatted successfully (${privateKeyBytes.length} bytes)`)

    // Create keypair from private key
    console.log("Creating keypair...")
    const keypair = Ed25519Keypair.fromSecretKey(privateKeyBytes)
    const address = keypair.getPublicKey().toSuiAddress()
    console.log(`Using address: ${address}`)

    // Create Sui client
    const client = new SuiClient({ url: getFullnodeUrl(NETWORK) })

    // Check if the contract directory exists
    if (!fs.existsSync(CONTRACT_DIR)) {
      console.error(`Contract directory not found at ${CONTRACT_DIR}`)
      process.exit(1)
    }

    // Check if Move.toml exists
    const moveTomlPath = path.join(CONTRACT_DIR, "Move.toml")
    if (!fs.existsSync(moveTomlPath)) {
      console.error(`Move.toml not found at ${moveTomlPath}`)
      console.error("Please ensure you have a proper Move package structure with Move.toml")
      process.exit(1)
    }

    // Create build directory if it doesn't exist
    if (!fs.existsSync(BUILD_PATH)) {
      fs.mkdirSync(BUILD_PATH, { recursive: true })
    }

    // Compile the contract
    console.log("Compiling contract...")
    console.log(`Building Move package at: ${CONTRACT_DIR}`)

    try {
      execSync(`sui move build --path ${CONTRACT_DIR} --dump-bytecode-as-base64 --install-dir ${BUILD_PATH}`, {
        stdio: "inherit",
      })
      console.log("Contract compiled successfully")
    } catch (buildError) {
      console.error("Failed to compile Move contract")
      console.error("Make sure you have the Sui CLI installed and the Move package is properly structured")
      process.exit(1)
    }

    // Get the compiled modules
    const bytecodeModulesPath = path.join(BUILD_PATH, "bytecode_modules.json")
    if (!fs.existsSync(bytecodeModulesPath)) {
      console.error(`Bytecode modules file not found at ${bytecodeModulesPath}`)
      process.exit(1)
    }

    const buildOutput = JSON.parse(fs.readFileSync(bytecodeModulesPath, "utf8"))
    const modules = buildOutput.modules

    // Deploy the contract
    console.log("Deploying contract...")
    const tx = new Transaction()

    // Publish the package
    const [upgradeCap] = tx.publish({
      modules,
      dependencies: buildOutput.dependencies,
    })

    // Transfer the upgrade capability to the sender
    tx.transferObjects([upgradeCap], tx.pure(address))

    // Execute the transaction
    const result = await client.signAndExecuteTransaction({
      signer: keypair,
      transaction: tx,
      options: {
        showEffects: true,
        showEvents: true,
        showObjectChanges: true,
      },
    })

    // Check if the transaction was successful
    if (result.effects?.status.status !== "success") {
      console.error("Transaction failed:", result.effects?.status.error)
      process.exit(1)
    }

    // Get the package ID
    const packageId = result.objectChanges?.find((change) => change.type === "published")?.packageId

    if (!packageId) {
      console.error("Failed to get package ID")
      process.exit(1)
    }

    console.log(`Contract deployed successfully!`)
    console.log(`Package ID: ${packageId}`)
    console.log(`Transaction hash: ${result.digest}`)
    console.log(`Explorer URL: https://explorer.sui.io/txblock/${result.digest}?network=${NETWORK}`)

    // Find the registry object ID
    let registryObjectId: string | undefined
    let adminCapObjectId: string | undefined

    // Safely find the registry object ID
    const registryObject = result.objectChanges?.find(
      (change) =>
        change.type === "created" &&
        "objectType" in change &&
        change.objectType.includes("::package_registry::Registry"),
    )

    if (registryObject && "objectId" in registryObject) {
      registryObjectId = registryObject.objectId
      console.log(`Registry Object ID: ${registryObjectId}`)
    }

    // Safely find the admin capability object ID
    const adminCapObject = result.objectChanges?.find(
      (change) =>
        change.type === "created" &&
        "objectType" in change &&
        change.objectType.includes("::package_registry::RegistryAdmin"),
    )

    if (adminCapObject && "objectId" in adminCapObject) {
      adminCapObjectId = adminCapObject.objectId
      console.log(`Admin Capability Object ID: ${adminCapObjectId}`)
    }

    // Create environment variables for Next.js
    const envContent = `
NEXT_PUBLIC_SUI_PACKAGE_ID=${packageId}
NEXT_PUBLIC_SUI_REGISTRY_ID=${registryObjectId || ""}
NEXT_PUBLIC_SUI_ADMIN_CAP_ID=${adminCapObjectId || ""}
NEXT_PUBLIC_SUI_NETWORK=${NETWORK}
`

    // Write to .env.local file
    fs.writeFileSync(path.join(__dirname, "../.env.local"), envContent)
    console.log("Environment variables saved to .env.local")
  } catch (error) {
    console.error("Error:", error)
    process.exit(1)
  }
}

main()
