export interface Transaction {
  id: string
  package_id: string
  amount: number
  transaction_hash: string
  status: string
  created_at: string
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
  try {
    // For development, you can switch between mock and real API
    // const response = await fetch(`/api/mock/sui?userId=${userId}`)
    const response = await fetch(`/api/sui?userId=${userId}`)
    const data = await response.json()
    return data.transactions || []
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return []
  }
}

export async function processPayment(
  packageId: string,
  userId: string,
  walletAddress: string,
  amount: number,
): Promise<any> {
  try {
    const response = await fetch("/api/sui", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        packageId,
        userId,
        walletAddress,
        amount,
      }),
    })

    const data = await response.json()
    return data
  } catch (error) {
    console.error("Error processing payment:", error)
    return { success: false, error: "Failed to process payment" }
  }
}
