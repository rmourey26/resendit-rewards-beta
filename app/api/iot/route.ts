import { NextResponse } from "next/server"
import { supabaseServer } from "../supabase/server"

export async function POST(request: Request) {
  try {
    const { sensorId, packageId, type, value, location, timestamp = new Date().toISOString() } = await request.json()

    if (!sensorId || !packageId) {
      return NextResponse.json({ error: "Sensor ID and Package ID are required" }, { status: 400 })
    }

    // Prepare sensor data based on event type
    const sensorData: any = {
      iot_sensor_id: sensorId,
      timestamp,
    }

    // Add appropriate data based on event type
    if (type === "temperature") {
      sensorData.temperature = value
    } else if (type === "humidity") {
      sensorData.humidity = value
    } else if (type === "battery") {
      sensorData.battery_level = value
    }

    // Add location data if provided
    if (location) {
      sensorData.location = location
    }

    // Record sensor data
    const { data, error } = await supabaseServer.from("iot_sensor_data").insert(sensorData).select()

    if (error) {
      console.error("Error recording sensor data:", error)
      return NextResponse.json({ error: "Failed to record sensor data" }, { status: 500 })
    }

    // Get the current package status
    const { data: packageData, error: packageError } = await supabaseServer
      .from("reusable_packaging")
      .select("status, user_id")
      .eq("id", packageId)
      .single()

    if (packageError) {
      console.error("Error fetching package status:", packageError)
      return NextResponse.json({ error: "Failed to fetch package status" }, { status: 500 })
    }

    let paymentTriggered = false
    let transactionData = null

    // Check if this is a pickup event based on location or other sensor data
    if (location && location.event === "pickup" && packageData.status === "pending_return") {
      // Update package status
      await supabaseServer
        .from("reusable_packaging")
        .update({
          status: "in_transit_return",
          updated_at: new Date().toISOString(),
        })
        .eq("id", packageId)

      // In a real implementation, this would trigger a payment on the Sui blockchain
      // For now, we'll simulate a payment
      const userId = packageData.user_id || (await getUserIdFromPackage(packageId))

      if (userId) {
        // Get user wallet address
        const { data: userData, error: userError } = await supabaseServer.auth.admin.getUserById(userId)

        if (userError) {
          console.error("Error fetching user data:", userError)
        } else {
          const walletAddress =
            userData.user?.user_metadata?.wallet_address || `0x${Math.random().toString(16).substring(2, 42)}`

          // Record the transaction
          const amount = Math.floor(Math.random() * 30) + 20 // Random amount between 20-50 SUI
          const transactionHash = `0x${Math.random().toString(16).substring(2, 42)}`

          const { data: txData, error: txError } = await supabaseServer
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

          if (txError) {
            console.error("Error recording transaction:", txError)
          } else {
            paymentTriggered = true
            transactionData = txData[0]
          }
        }
      }
    }
    // Check if this is a delivery event
    else if (location && location.event === "delivery" && packageData.status === "in_transit_return") {
      // Update package status to returned
      await supabaseServer
        .from("reusable_packaging")
        .update({
          status: "returned",
          updated_at: new Date().toISOString(),
          reuse_count: supabaseServer.rpc("increment", {
            row_id: packageId,
            table: "reusable_packaging",
            column: "reuse_count",
          }),
        })
        .eq("id", packageId)
    }
    // Check if this is a damage event
    else if (type === "damage") {
      // Update package metadata to include damage information
      await supabaseServer
        .from("reusable_packaging")
        .update({
          metadata: {
            damaged: true,
            damage_type: value || "unknown",
            damage_reported_at: new Date().toISOString(),
          },
          updated_at: new Date().toISOString(),
        })
        .eq("id", packageId)
    }

    return NextResponse.json({
      success: true,
      sensorData: data[0],
      paymentTriggered,
      transactionData,
      message: paymentTriggered ? "Pickup detected! Payment has been processed." : "Sensor data recorded successfully.",
    })
  } catch (error) {
    console.error("Error processing IoT data:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Helper function to get user ID from package
async function getUserIdFromPackage(packageId: string): Promise<string | null> {
  try {
    const { data, error } = await supabaseServer
      .from("shipping")
      .select("metadata->user_id")
      .eq("package_ids", `["${packageId}"]`)
      .single()

    if (error || !data) {
      console.error("Error fetching user ID from package:", error)
      return null
    }

    return data.user_id
  } catch (error) {
    console.error("Error in getUserIdFromPackage:", error)
    return null
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sensorId = searchParams.get("sensorId")

  if (!sensorId) {
    return NextResponse.json({ error: "Sensor ID is required" }, { status: 400 })
  }

  const { data, error } = await supabaseServer
    .from("iot_sensor_data")
    .select("*")
    .eq("iot_sensor_id", sensorId)
    .order("timestamp", { ascending: false })
    .limit(10)

  if (error) {
    console.error("Error fetching sensor data:", error)
    return NextResponse.json({ error: "Failed to fetch sensor data" }, { status: 500 })
  }

  return NextResponse.json({ sensorData: data })
}
