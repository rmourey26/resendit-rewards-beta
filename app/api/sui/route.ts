import { NextResponse } from "next/server"
import { supabaseServer } from "../supabase/server"

export async function POST(request: Request) {
  try {
    const { packageId, userId, walletAddress, amount } = await request.json()

    // Validate input
    if (!packageId || !userId || !walletAddress || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // In a real implementation, this would interact with the Sui blockchain
    // For now, we'll simulate a successful transaction
    const transactionHash = `0x${Math.random().toString(16).substring(2, 42)}`

    // Record the transaction in Supabase
    const { data, error } = await supabaseServer
      .from("sui_transactions")
      .insert({
        package_id: packageId,
        user_id: userId,
        wallet_address: walletAddress,
        amount: amount,
        transaction_hash: transactionHash,
        status: "completed",
      })
      .select()

    if (error) {
      console.error("Error recording transaction:", error)
      return NextResponse.json({ error: "Failed to record transaction" }, { status: 500 })
    }

    // Update the package status
    const { error: packageError } = await supabaseServer
      .from("reusable_packaging")
      .update({ status: "returned", updated_at: new Date().toISOString() })
      .eq("id", packageId)

    if (packageError) {
      console.error("Error updating package status:", packageError)
      return NextResponse.json({ error: "Failed to update package status" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      transaction: data[0],
      transactionHash,
    })
  } catch (error) {
    console.error("Error processing payment:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")

  if (!userId) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 })
  }

  const { data, error } = await supabaseServer
    .from("sui_transactions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching transactions:", error)
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 })
  }

  return NextResponse.json({ transactions: data })
}
