"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PackageIcon, RefreshCw, TruckIcon } from "lucide-react"
import { CardTitle } from "@/components/ui/card"
import { getPackages, initiateReturn, type Package } from "@/services/package-service"
import Link from "next/link"

interface PackageListProps {
  userId: string
  status?: string
}

export function PackageList({ userId, status }: PackageListProps) {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPackages = async () => {
      setLoading(true)
      try {
        const data = await getPackages(userId, status)
        setPackages(data)
        setError(null)
      } catch (err) {
        console.error("Error fetching packages:", err)
        setError("Failed to load packages. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

    fetchPackages()
  }, [userId, status])

  const handleInitiateReturn = async (packageId: string) => {
    try {
      const success = await initiateReturn(packageId)
      if (success) {
        // Update the local state
        setPackages(packages.map((pkg) => (pkg.id === packageId ? { ...pkg, status: "pending_return" } : pkg)))
      }
    } catch (error) {
      console.error("Error initiating return:", error)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-gradient-to-r from-tech-green to-tech-cyan text-white">Active</Badge>
      case "pending_return":
        return <Badge className="bg-gradient-to-r from-tech-purple to-tech-indigo text-white">Pending Return</Badge>
      case "in_transit_return":
        return <Badge className="bg-gradient-to-r from-tech-blue to-tech-cyan text-white">In Transit</Badge>
      case "returned":
        return <Badge className="bg-gradient-to-r from-tech-indigo to-tech-purple text-white">Returned</Badge>
      default:
        return <Badge className="bg-tech-dark text-tech-glow">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="w-12 h-12 rounded-full border-4 border-tech-neon border-t-transparent animate-spin mx-auto mb-4"></div>
        <p className="text-tech-glow">Loading packages...</p>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="text-center p-12">
          <PackageIcon className="mx-auto h-16 w-16 text-tech-glow/30" />
          <p className="mt-6 text-lg font-medium text-tech-glow">Error Loading Packages</p>
          <p className="text-sm text-tech-glow/70 mt-2">{error}</p>
          <Button
            className="mt-6 bg-gradient-to-r from-gradient-start to-gradient-end"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (packages.length === 0) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="text-center p-12">
          <PackageIcon className="mx-auto h-16 w-16 text-tech-glow/30" />
          <p className="mt-6 text-lg font-medium text-tech-glow">No packages found</p>
          <p className="text-sm text-tech-glow/70">
            {status === "pending_return"
              ? "You don't have any packages pending return"
              : "You don't have any active packages"}
          </p>
          <p className="text-xs text-tech-glow/50 mt-4">
            Try logging in with a different test user account to see different packages
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {packages.map((pkg) => (
        <Card key={pkg.id} className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/10 via-tech-blue/5 to-transparent"></div>
          <CardHeader className="relative z-10">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-tech-glow">{pkg.name}</CardTitle>
                <CardDescription className="text-tech-glow/70">ID: {pkg.package_id.substring(0, 8)}...</CardDescription>
              </div>
              {getStatusBadge(pkg.status)}
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-tech-glow/70">Tracking:</span>
                <span className="text-sm font-medium text-tech-glow">{pkg.shipping.tracking_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-tech-glow/70">Carrier:</span>
                <span className="text-sm font-medium text-tech-glow">{pkg.shipping.carrier || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-tech-glow/70">Dimensions:</span>
                <span className="text-sm font-medium text-tech-glow">
                  {pkg.dimensions.width}x{pkg.dimensions.height}x{pkg.dimensions.depth} cm
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-tech-glow/70">Weight Capacity:</span>
                <span className="text-sm font-medium text-tech-glow">{pkg.weight_capacity} kg</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="relative z-10">
            {pkg.status === "active" && (
              <>
                <Button
                  onClick={() => handleInitiateReturn(pkg.id)}
                  className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300 mr-2"
                >
                  <RefreshCw className="mr-2 h-4 w-4" /> Initiate Return
                </Button>
                <Button asChild variant="outline" className="border-tech-indigo text-tech-neon">
                  <Link href={`/packages/${pkg.id}`}>Details</Link>
                </Button>
              </>
            )}
            {pkg.status === "pending_return" && (
              <>
                <Button variant="outline" className="w-full border-tech-indigo text-tech-neon mr-2" disabled>
                  <TruckIcon className="mr-2 h-4 w-4" /> Awaiting Pickup
                </Button>
                <Button asChild variant="outline" className="border-tech-indigo text-tech-neon">
                  <Link href={`/packages/${pkg.id}`}>Details</Link>
                </Button>
              </>
            )}
            {pkg.status === "in_transit_return" && (
              <>
                <Button variant="outline" className="w-full border-tech-indigo text-tech-neon mr-2" disabled>
                  <TruckIcon className="mr-2 h-4 w-4" /> In Transit
                </Button>
                <Button asChild variant="outline" className="border-tech-indigo text-tech-neon">
                  <Link href={`/packages/${pkg.id}`}>Details</Link>
                </Button>
              </>
            )}
            {pkg.status === "returned" && (
              <>
                <Button variant="outline" className="w-full border-tech-indigo text-tech-neon mr-2" disabled>
                  Returned & Rewarded
                </Button>
                <Button asChild variant="outline" className="border-tech-indigo text-tech-neon">
                  <Link href={`/packages/${pkg.id}`}>Details</Link>
                </Button>
              </>
            )}
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
