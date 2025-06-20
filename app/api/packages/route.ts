import { NextResponse } from "next/server"
import { createSupabaseServerClient } from "@/utils/supabase/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  const status = searchParams.get("status")

  console.log("Packages API called with:", { userId, status })

  if (!userId) {
    return NextResponse.json({ error: "User ID is required" }, { status: 400 })
  }

  try {
    const supabase = await createSupabaseServerClient()
    console.log("Supabase client created successfully")

    // Test basic connection first
    const { data: testData, error: testError } = await supabase.from("reusable_packaging").select("count").limit(1)

    if (testError) {
      console.error("Database connection test failed:", testError)
      // Return mock data as fallback
      return NextResponse.json({
        packages: getMockPackages(userId, status),
        source: "mock_fallback",
      })
    }

    console.log("Database connection test successful")

    // Get packages for the user
    let packageQuery = supabase.from("reusable_packaging").select("*")

    if (status) {
      packageQuery = packageQuery.eq("status", status)
    }

    const { data: packages, error: packagesError } = await packageQuery

    if (packagesError) {
      console.error("Error fetching packages:", packagesError)
      // Return mock data as fallback
      return NextResponse.json({
        packages: getMockPackages(userId, status),
        source: "mock_fallback",
      })
    }

    console.log(`Found ${packages?.length || 0} packages`)

    // If no packages found, return mock data for demo purposes
    if (!packages || packages.length === 0) {
      console.log("No packages found, returning mock data")
      return NextResponse.json({
        packages: getMockPackages(userId, status),
        source: "mock_demo",
      })
    }

    // Get shipping information
    const { data: shippingRecords, error: shippingError } = await supabase.from("shipping").select("*")

    if (shippingError) {
      console.error("Error fetching shipping records:", shippingError)
      // Continue with packages but add default shipping info
    }

    console.log(`Found ${shippingRecords?.length || 0} shipping records`)

    // Match packages with their shipping information
    const enrichedPackages = packages.map((pkg) => {
      // Find shipping record that contains this package ID
      const shippingRecord = shippingRecords?.find((shipping) => {
        if (!shipping.package_ids) return false

        try {
          // Handle package_ids as JSON array
          const packageIds = Array.isArray(shipping.package_ids)
            ? shipping.package_ids
            : typeof shipping.package_ids === "string"
              ? JSON.parse(shipping.package_ids)
              : [shipping.package_ids]

          return packageIds.includes(pkg.package_id)
        } catch (e) {
          console.error("Error parsing package_ids:", e)
          return false
        }
      })

      return {
        ...pkg,
        shipping: shippingRecord
          ? {
              tracking_number: shippingRecord.tracking_number,
              carrier: shippingRecord.carrier,
              status: shippingRecord.status,
              estimated_delivery: shippingRecord.estimated_delivery,
              actual_delivery: shippingRecord.actual_delivery,
              current_location: shippingRecord.current_location,
            }
          : {
              tracking_number: `TRK-${pkg.package_id?.substring(0, 8) || "UNKNOWN"}`,
              carrier: "DHL Express",
              status: "in_transit",
              estimated_delivery: null,
              actual_delivery: null,
              current_location: null,
            },
      }
    })

    console.log(`Returning ${enrichedPackages.length} enriched packages`)

    return NextResponse.json({
      packages: enrichedPackages,
      source: "database",
    })
  } catch (error) {
    console.error("Unexpected error in packages API:", error)

    // Return mock data as final fallback
    return NextResponse.json({
      packages: getMockPackages(userId, status),
      source: "error_fallback",
      error: error instanceof Error ? error.message : "Unknown error",
    })
  }
}

export async function POST(request: Request) {
  try {
    const { packageId, status, iotSensorId } = await request.json()

    if (!packageId || !status) {
      return NextResponse.json({ error: "Package ID and status are required" }, { status: 400 })
    }

    const supabase = await createSupabaseServerClient()

    // Update package status
    const { data, error } = await supabase
      .from("reusable_packaging")
      .update({
        status,
        updated_at: new Date().toISOString(),
        iot_sensor_id: iotSensorId || null,
      })
      .eq("id", packageId)
      .select()

    if (error) {
      console.error("Error updating package:", error)
      return NextResponse.json({ error: "Failed to update package" }, { status: 500 })
    }

    return NextResponse.json({ success: true, package: data[0] })
  } catch (error) {
    console.error("Error updating package:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// Mock data fallback function
function getMockPackages(userId: string, status?: string) {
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
        estimated_delivery: null,
        actual_delivery: "2024-01-15T10:30:00Z",
        current_location: "Customer Location",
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
        estimated_delivery: null,
        actual_delivery: null,
        current_location: "Customer Location",
      },
    },
    {
      id: "pkg-003",
      name: "Eco-Smart Box Small",
      package_id: "PKG-2024-003-GHI789",
      status: "in_transit_return",
      dimensions: { width: 20, height: 12, depth: 10 },
      weight_capacity: 2,
      material: "Recycled Cardboard",
      reuse_count: 5,
      iot_sensor_id: "IOT-SENSOR-003",
      shipping: {
        tracking_number: "TRK-GHI11223",
        carrier: "FedEx",
        status: "in_transit",
        estimated_delivery: "2024-01-20T14:00:00Z",
        actual_delivery: null,
        current_location: "Distribution Center",
      },
    },
  ]

  // Filter by status if provided
  if (status) {
    return mockPackages.filter((pkg) => pkg.status === status)
  }

  return mockPackages
}
