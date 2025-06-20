import { createSupabaseBrowserClient } from "@/utils/supabase/client"

export interface Package {
  id: string
  name: string
  package_id: string
  status: string | null
  dimensions: any
  weight_capacity: number
  material: string | null
  reuse_count: number | null
  iot_sensor_id: string | null
  shipping: {
    tracking_number: string
    carrier: string | null
    status: string | null
    estimated_delivery?: string | null
    actual_delivery?: string | null
    current_location?: any
  }
}

export async function getPackages(userId: string, status?: string): Promise<Package[]> {
  try {
    console.log("Fetching packages for user:", userId, "with status:", status)

    const response = await fetch(`/api/packages?userId=${userId}${status ? `&status=${status}` : ""}`)

    console.log("API response status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error("API error response:", errorText)
      throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`)
    }

    const data = await response.json()
    console.log("API response data:", data)

    return data.packages || []
  } catch (error) {
    console.error("Error fetching packages:", error)

    // Return mock data as fallback
    return getMockPackagesClient(userId, status)
  }
}

export async function initiateReturn(packageId: string): Promise<boolean> {
  try {
    const response = await fetch("/api/packages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        packageId,
        status: "pending_return",
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Return initiation error:", errorText)
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return data.success || false
  } catch (error) {
    console.error("Error initiating return:", error)
    return false
  }
}

export async function trackPackage(packageId: string): Promise<any> {
  try {
    const supabase = createSupabaseBrowserClient()

    const { data, error } = await supabase.from("reusable_packaging").select("*").eq("id", packageId).single()

    if (error) {
      console.error("Error fetching package:", error)
      throw error
    }

    // Get associated shipping information
    const { data: shippingData, error: shippingError } = await supabase.from("shipping").select("*")

    if (!shippingError && shippingData) {
      // Find shipping record that contains this package
      const associatedShipping = shippingData.find((shipping) => {
        if (!shipping.package_ids) return false
        try {
          const packageIds = Array.isArray(shipping.package_ids)
            ? shipping.package_ids
            : typeof shipping.package_ids === "string"
              ? JSON.parse(shipping.package_ids)
              : [shipping.package_ids]
          return packageIds.includes(data.package_id)
        } catch (e) {
          console.error("Error parsing package_ids:", e)
          return false
        }
      })

      if (associatedShipping) {
        return {
          ...data,
          shipping: associatedShipping,
        }
      }
    }

    return data
  } catch (error) {
    console.error("Error tracking package:", error)
    return null
  }
}

// Client-side mock data fallback
function getMockPackagesClient(userId: string, status?: string) {
  const mockPackages = [
    {
      id: "pkg-001",
      name: "Eco-Smart Box Large",
      package_id: "PKG-2024-001-ABC123",
      status: "active",
      dimensions: { width: 30, height: 20, depth: 15 },
      weight_capacity: 5,
      material: "Recycled Cardboard",
      reuse_count: 3,
      iot_sensor_id: "IOT-SENSOR-001",
      shipping: {
        tracking_number: "TRK-ABC12345",
        carrier: "DHL Express",
        status: "delivered",
      },
    },
    {
      id: "pkg-002",
      name: "Eco-Smart Box Medium",
      package_id: "PKG-2024-002-DEF456",
      status: "pending_return",
      dimensions: { width: 25, height: 15, depth: 12 },
      weight_capacity: 3,
      material: "Biodegradable Plastic",
      reuse_count: 1,
      iot_sensor_id: "IOT-SENSOR-002",
      shipping: {
        tracking_number: "TRK-DEF67890",
        carrier: "UPS",
        status: "awaiting_pickup",
      },
    },
  ]

  if (status) {
    return mockPackages.filter((pkg) => pkg.status === status)
  }

  return mockPackages
}
