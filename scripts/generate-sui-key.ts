/**
 * This script helps generate and verify a Sui private key
 *
 * To run this script:
 * 1. Install ts-node: npm install -g ts-node
 * 2. Run: ts-node scripts/generate-sui-key.ts
 */

import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519"
import { fromB64, fromHEX, toB64, toHEX } from "@mysten/sui.js/utils"

function generateNewKey() {
  const keypair = new Ed25519Keypair()
  const privateKeyBytes = keypair.export().privateKey
  const privateKeyHex = `0x${toHEX(privateKeyBytes)}`
  const privateKeyB64 = toB64(privateKeyBytes)
  const address = keypair.getPublicKey().toSuiAddress()

  console.log("Generated new Sui key pair:")
  console.log(`Address: ${address}`)
  console.log(`Private Key (hex): ${privateKeyHex}`)
  console.log(`Private Key (base64): ${privateKeyB64}`)
  console.log("\nUse one of these formats for your SUI_PRIVATE_KEY environment variable.")
  console.log("The hex format with 0x prefix is recommended for consistency.")
}

function verifyExistingKey() {
  const privateKey = process.env.SUI_PRIVATE_KEY

  if (!privateKey) {
    console.error("SUI_PRIVATE_KEY environment variable is not set.")
    return
  }

  try {
    // Try to detect the format of the private key
    let privateKeyBytes: Uint8Array

    // Check if it's a hex string (with or without 0x prefix)
    const hexPrivateKey = privateKey.startsWith("0x") ? privateKey.slice(2) : privateKey
    const isHex = /^[0-9a-fA-F]+$/.test(hexPrivateKey)

    // Check if it's a base64 string
    const isBase64 = /^[A-Za-z0-9+/=]+$/.test(privateKey) && privateKey.length % 4 === 0

    console.log(`Private key format appears to be: ${isHex ? "hex" : isBase64 ? "base64" : "unknown"}`)
    console.log(`Private key length: ${privateKey.length} characters`)

    if (isHex) {
      privateKeyBytes = fromHEX(hexPrivateKey)
    } else if (isBase64) {
      privateKeyBytes = fromB64(privateKey)
    } else {
      throw new Error("Private key is not in a recognized format (hex or base64)")
    }

    console.log(`Decoded private key length: ${privateKeyBytes.length} bytes`)

    // Handle the case where the key is 33 bytes (likely has a version byte)
    if (privateKeyBytes.length === 33) {
      console.log("Detected 33-byte key, removing first byte (likely version byte)")
      // Create a new Uint8Array without the first byte
      const actualKey = new Uint8Array(32)
      for (let i = 0; i < 32; i++) {
        actualKey[i] = privateKeyBytes[i + 1]
      }
      privateKeyBytes = actualKey
      console.log(`Adjusted key length: ${privateKeyBytes.length} bytes`)
    }

    if (privateKeyBytes.length !== 32) {
      console.warn(`Warning: Expected 32 bytes, got ${privateKeyBytes.length} bytes`)
    }

    const keypair = Ed25519Keypair.fromSecretKey(privateKeyBytes)
    const address = keypair.getPublicKey().toSuiAddress()

    console.log(`Successfully created keypair from private key`)
    console.log(`Address: ${address}`)
    console.log(`\nYour private key is valid and can be used with the deploy-contract script.`)
  } catch (error) {
    console.error(`Error verifying private key: ${error.message}`)
    console.log("\nPlease generate a new key pair using this script with the --generate flag.")
  }
}

// Main function
function main() {
  const args = process.argv.slice(2)

  if (args.includes("--generate") || args.includes("-g")) {
    generateNewKey()
  } else {
    verifyExistingKey()
  }
}

main()
