"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft, PackageIcon, Cpu } from "lucide-react"
import { PackageTracker } from "@/components/package-tracker"
import { IoTSensorData } from "@/components/iot-sensor-data"
import { trackPackage } from "@/services/package-service"
import { supabaseClient } from "@/app/api/supabase/client"

export default function PackageDetailPage() {
  const params = useParams()
  const router = useRouter()
  const packageId = params.id as string
  const [packageData, setPackageData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession()

      if (session?.user) {
        setUser(session.user)
      } else {
        router.push("/login")
      }
    }

    getUser()
  }, [router])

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
      <div className="min-h-screen bg-tech-dark tech-grid flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-tech-neon border-t-transparent animate-spin mb-4"></div>
          <p className="text-tech-glow">Loading package details...</p>
        </div>
      </div>
    )
  }

  if (!packageData) {
    return (
      <div className="min-h-screen bg-tech-dark tech-grid p-4">
        <div className="container mx-auto max-w-4xl">
          <Button asChild variant="ghost" className="mb-6 text-tech-glow hover:text-tech-neon hover:bg-tech-dark/50">
            <Link href="/dashboard">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>

          <div className="text-center p-12 bg-tech-darker/80 backdrop-blur-sm rounded-lg border border-tech-indigo/30">
            <PackageIcon className="mx-auto h-16 w-16 text-tech-glow/30" />
            <p className="mt-6 text-lg font-medium text-tech-glow">Package not found</p>
            <p className="text-sm text-tech-glow/70 mt-2">
              The package you're looking for doesn't exist or is no longer available
            </p>
            <Button asChild className="mt-6 bg-gradient-to-r from-gradient-start to-gradient-end">
              <Link href="/dashboard">Return to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-tech-dark tech-grid p-4">
      <div className="absolute inset-0 bg-gradient-radial from-tech-purple/10 via-transparent to-transparent opacity-50"></div>

      <div className="container mx-auto max-w-4xl relative z-10">
        <Button asChild variant="ghost" className="mb-6 text-tech-glow hover:text-tech-neon hover:bg-tech-dark/50">
          <Link href="/dashboard">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <PackageTracker packageId={packageId} />
          </div>
          <div className="space-y-6">
            {packageData.iot_sensor_id && (
              <>
                <IoTSensorData sensorId={packageData.iot_sensor_id} />

                {user && (
                  <Button
                    asChild
                    className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
                  >
                    <Link href="/iot-simulation">
                      <Cpu className="mr-2 h-4 w-4" /> Simulate IoT Events
                    </Link>
                  </Button>
                )}
              </>
            )}

            <div className="bg-tech-darker/80 backdrop-blur-sm rounded-lg border border-tech-indigo/30 p-4">
              <h3 className="text-tech-glow font-medium mb-3">Package Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-tech-glow/70">Material:</span>
                  <span className="text-sm font-medium text-tech-glow">{packageData.material || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-tech-glow/70">Dimensions:</span>
                  <span className="text-sm font-medium text-tech-glow">
                    {packageData.dimensions
                      ? `${packageData.dimensions.width}x${packageData.dimensions.height}x${packageData.dimensions.depth} cm`
                      : "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-tech-glow/70">Weight Capacity:</span>
                  <span className="text-sm font-medium text-tech-glow">{packageData.weight_capacity} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-tech-glow/70">Reuse Count:</span>
                  <span className="text-sm font-medium text-tech-glow">{packageData.reuse_count || 0}</span>
                </div>
              </div>
            </div>

            {packageData.status === "active" && (
              <Button
                className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
                onClick={() => (window.location.href = `/packages/${packageId}/return`)}
              >
                Initiate Return
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
