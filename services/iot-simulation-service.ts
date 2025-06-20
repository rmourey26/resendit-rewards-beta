import { supabaseClient } from "@/app/api/supabase/client"

export interface SimulationEvent {
  type: "temperature" | "humidity" | "location" | "battery" | "pickup" | "delivery" | "damage"
  value?: number
  location?: {
    latitude: number
    longitude: number
    city: string
    state: string
    event?: string
  }
  timestamp?: string
}

export interface SimulationResult {
  success: boolean
  message: string
  data?: any
  paymentTriggered?: boolean
  transactionHash?: string
}

export async function sendIoTEvent(
  sensorId: string,
  packageId: string,
  event: SimulationEvent,
): Promise<SimulationResult> {
  try {
    // Prepare the data to send to the API
    const payload = {
      sensorId,
      packageId,
      ...event,
      timestamp: event.timestamp || new Date().toISOString(),
    }

    // Send the event to the IoT API
    const response = await fetch("/api/iot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    const data = await response.json()
    return data
  } catch (error) {
    console.error("Error sending IoT event:", error)
    return {
      success: false,
      message: "Failed to send IoT event",
    }
  }
}

export async function getIoTSensorHistory(sensorId: string): Promise<any[]> {
  try {
    const { data, error } = await supabaseClient
      .from("iot_sensor_data")
      .select("*")
      .eq("iot_sensor_id", sensorId)
      .order("timestamp", { ascending: false })
      .limit(10)

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error fetching IoT sensor history:", error)
    return []
  }
}

export async function getPackageWithSensor(userId: string): Promise<any[]> {
  try {
    const { data, error } = await supabaseClient
      .from("reusable_packaging")
      .select("*, shipping!inner(*)")
      .eq("shipping.metadata->user_id", userId)
      .not("iot_sensor_id", "is", null)
      .order("created_at", { ascending: false })

    if (error) throw error
    return data || []
  } catch (error) {
    console.error("Error fetching packages with sensors:", error)
    return []
  }
}
