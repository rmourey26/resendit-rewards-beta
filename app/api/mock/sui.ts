import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")

  // Sample transaction data
  const transactions = [
    {
      id: "1",
      package_id: "PKG-FP-005",
      amount: 25.0,
      transaction_hash: "0x3a7e21fe1af5147681f4b60d97f6cf5fe566e0c71c8f1e0a4e8f4b5c67738bc6",
      status: "completed",
      created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
    },
    {
      id: "2",
      package_id: "PKG-IB-004",
      amount: 30.0,
      transaction_hash: "0x5c67738bc6f2b87d27a99a147681f4b60d97f6cf5fe566e0c71c8f1e0a4e8f4b",
      status: "pending",
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    },
    {
      id: "3",
      package_id: "PKG-SP-003",
      amount: 15.0,
      transaction_hash: "0x97f6cf5fe566e0c71c8f1e0a4e8f4b5c67738bc6f2b87d27a99a147681f4b60d",
      status: "completed",
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
    },
    {
      id: "4",
      package_id: "PKG-LC-002",
      amount: 45.0,
      transaction_hash: "0x1e0a4e8f4b5c67738bc6f2b87d27a99a147681f4b60d97f6cf5fe566e0c71c8f",
      status: "completed",
      created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    },
    {
      id: "5",
      package_id: "PKG-SB-001",
      amount: 20.0,
      transaction_hash: "0xf4b60d97f6cf5fe566e0c71c8f1e0a4e8f4b5c67738bc6f2b87d27a99a14768",
      status: "completed",
      created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 days ago
    },
  ]

  return NextResponse.json({ transactions })
}
