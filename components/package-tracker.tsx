"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPinIcon, PackageIcon, TruckIcon } from "lucide-react"
import { trackPackage } from "@/services/package-service"

interface PackageTrackerProps {
  packageId: string
}

export function PackageTracker({ packageId }: PackageTrackerProps) {
  const [packageData, setPackageData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPackageData = async () => {
      setLoading(true)
      const data = await trackPackage(packageId)
      setPackageData(data)
      setLoading(false)
    }

    fetchPackageData()
  }, [packageId])

  if (loading) {
    return (
      <div className="text-center p-8">
        <div className="w-12 h-12 rounded-full border-4 border-tech-neon border-t-transparent animate-spin mx-auto mb-4"></div>
        <p className="text-tech-glow">Loading package data...</p>
      </div>
    )
  }

  if (!packageData) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="text-center p-12">
          <PackageIcon className="mx-auto h-16 w-16 text-tech-glow/30" />
          <p className="mt-6 text-lg font-medium text-tech-glow">Package not found</p>
          <p className="text-sm text-tech-glow/70">
            The package you're looking for doesn't exist or is no longer available
          </p>
        </CardContent>
      </Card>
    )
  }

  const getStatusStep = (status: string | null) => {
    switch (status) {
      case "active":
        return 1
      case "pending_return":
        return 2
      case "in_transit_return":
        return 3
      case "returned":
        return 4
      default:
        return 0
    }
  }

  const currentStep = getStatusStep(packageData.status)

  return (
    <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/10 via-tech-blue/5 to-transparent"></div>
      <CardHeader className="relative z-10">
        <CardTitle className="text-tech-glow flex items-center">
          <PackageIcon className="h-5 w-5 mr-2 text-brand-green" />
          Package Tracker
        </CardTitle>
        <CardDescription className="text-tech-glow/70">Track your package: {packageData.package_id}</CardDescription>
      </CardHeader>
      <CardContent className="relative z-10 space-y-6">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h3 className="text-lg font-medium text-white">{packageData.name}</h3>
            <p className="text-sm text-tech-glow/70">{packageData.material}</p>
          </div>
          <Badge
            className={`
              ${packageData.status === "active" ? "bg-tech-blue" : ""}
              ${packageData.status === "pending_return" ? "bg-tech-purple" : ""}
              ${packageData.status === "in_transit_return" ? "bg-tech-indigo" : ""}
              ${packageData.status === "returned" ? "bg-brand-green" : ""}
              text-white
            `}
          >
            {packageData.status}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-tech-glow/70">Tracking:</span>
            <span className="text-sm font-medium text-tech-glow">{packageData.shipping?.tracking_number || "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-tech-glow/70">Carrier:</span>
            <span className="text-sm font-medium text-tech-glow">{packageData.shipping?.carrier || "N/A"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-tech-glow/70">Reuse Count:</span>
            <span className="text-sm font-medium text-tech-glow">{packageData.reuse_count || 0}</span>
          </div>
        </div>

        <div className="pt-4">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-tech-indigo/30"></div>
            </div>
            <div className="relative flex justify-between text-sm">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    currentStep >= 1
                      ? "bg-gradient-to-r from-gradient-start to-gradient-mid text-white"
                      : "bg-tech-dark border border-tech-indigo/30 text-tech-glow/50"
                  }`}
                >
                  <PackageIcon className="h-4 w-4" />
                </div>
                <span className={`mt-2 ${currentStep >= 1 ? "text-tech-glow" : "text-tech-glow/50"}`}>Active</span>
              </div>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    currentStep >= 2
                      ? "bg-gradient-to-r from-gradient-start to-gradient-mid text-white"
                      : "bg-tech-dark border border-tech-indigo/30 text-tech-glow/50"
                  }`}
                >
                  <TruckIcon className="h-4 w-4" />
                </div>
                <span className={`mt-2 ${currentStep >= 2 ? "text-tech-glow" : "text-tech-glow/50"}`}>
                  Return Initiated
                </span>
              </div>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    currentStep >= 3
                      ? "bg-gradient-to-r from-gradient-start to-gradient-mid text-white"
                      : "bg-tech-dark border border-tech-indigo/30 text-tech-glow/50"
                  }`}
                >
                  <MapPinIcon className="h-4 w-4" />
                </div>
                <span className={`mt-2 ${currentStep >= 3 ? "text-tech-glow" : "text-tech-glow/50"}`}>In Transit</span>
              </div>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    currentStep >= 4
                      ? "bg-gradient-to-r from-gradient-start to-gradient-mid text-white"
                      : "bg-tech-dark border border-tech-indigo/30 text-tech-glow/50"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                  </svg>
                </div>
                <span className={`mt-2 ${currentStep >= 4 ? "text-tech-glow" : "text-tech-glow/50"}`}>Returned</span>
              </div>
            </div>
          </div>
        </div>

        {packageData.shipping?.current_location && (
          <div className="mt-6 p-3 bg-tech-dark/50 rounded-lg border border-tech-indigo/30">
            <div className="flex items-center">
              <MapPinIcon className="h-5 w-5 text-tech-neon mr-2" />
              <span className="text-sm text-tech-glow">Current Location</span>
            </div>
            <p className="text-sm text-tech-glow mt-1">
              {packageData.shipping.current_location.city}, {packageData.shipping.current_location.state}
            </p>
          </div>
        )}

        <Button
          variant="outline"
          className="w-full mt-4 border-tech-indigo text-tech-neon hover:bg-tech-indigo/20"
          onClick={() => window.open(`https://tracking.example.com/${packageData.shipping?.tracking_number}`, "_blank")}
        >
          <TruckIcon className="mr-2 h-4 w-4" /> View Detailed Tracking
        </Button>
      </CardContent>
    </Card>
  )
}
