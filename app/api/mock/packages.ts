import { NextResponse } from "next/server"

// This is a mock API handler that returns sample data
// You can use this for development before connecting to the real database
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  const status = searchParams.get("status")

  // Sample data that matches our database schema
  const packages = [
    {
      id: "1",
      name: "Standard Box",
      package_id: "PKG-SB-001",
      status: "active",
      dimensions: { width: 30, height: 20, depth: 15 },
      weight_capacity: 5.0,
      material: "Recycled Plastic",
      reuse_count: 3,
      iot_sensor_id: "IOT-001",
      shipping: {
        tracking_number: "TRK123456789",
        carrier: "EcoShip",
        status: "in_transit",
      },
    },
    {
      id: "2",
      name: "Large Container",
      package_id: "PKG-LC-002",
      status: "active",
      dimensions: { width: 50, height: 40, depth: 30 },
      weight_capacity: 15.0,
      material: "Reinforced Composite",
      reuse_count: 2,
      iot_sensor_id: "IOT-002",
      shipping: {
        tracking_number: "TRK987654321",
        carrier: "GreenPost",
        status: "delivered",
      },
    },
    {
      id: "3",
      name: "Small Pouch",
      package_id: "PKG-SP-003",
      status: "pending_return",
      dimensions: { width: 25, height: 15, depth: 5 },
      weight_capacity: 1.0,
      material: "Recycled Fabric",
      reuse_count: 5,
      iot_sensor_id: "IOT-003",
      shipping: {
        tracking_number: "TRK456789123",
        carrier: "EcoShip",
        status: "return_initiated",
      },
    },
    {
      id: "4",
      name: "Insulated Box",
      package_id: "PKG-IB-004",
      status: "in_transit_return",
      dimensions: { width: 35, height: 25, depth: 20 },
      weight_capacity: 8.0,
      material: "Insulated Composite",
      reuse_count: 1,
      iot_sensor_id: "IOT-004",
      shipping: {
        tracking_number: "TRK789123456",
        carrier: "GreenPost",
        status: "return_in_transit",
      },
    },
    {
      id: "5",
      name: "Flat Pack",
      package_id: "PKG-FP-005",
      status: "returned",
      dimensions: { width: 40, height: 30, depth: 5 },
      weight_capacity: 10.0,
      material: "Recycled Cardboard",
      reuse_count: 4,
      iot_sensor_id: "IOT-005",
      shipping: {
        tracking_number: "TRK321654987",
        carrier: "EcoShip",
        status: "return_completed",
      },
    },
  ]

  // Filter by status if provided
  let filteredPackages = packages
  if (status) {
    filteredPackages = packages.filter((pkg) => pkg.status === status)
  }

  return NextResponse.json({ packages: filteredPackages })
}
