"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Thermometer, Droplets, Battery, MapPin } from "lucide-react"
import { supabaseClient } from "@/app/api/supabase/client"

interface IoTSensorDataProps {
  sensorId: string
}

export function IoTSensorData({ sensorId }: IoTSensorDataProps) {
  const [sensorData, setSensorData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSensorData = async () => {
      try {
        const { data, error } = await supabaseClient
          .from("iot_sensor_data")
          .select("*")
          .eq("iot_sensor_id", sensorId)
          .order("timestamp", { ascending: false })
          .limit(1)
          .single()

        if (error) throw error
        setSensorData(data)
      } catch (error) {
        console.error("Error fetching sensor data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchSensorData()

    // Set up a real-time subscription for updates
    const subscription = supabaseClient
      .channel("iot-sensor-updates")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "iot_sensor_data",
          filter: `iot_sensor_id=eq.${sensorId}`,
        },
        (payload) => {
          setSensorData(payload.new)
        },
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [sensorId])

  if (loading) {
    return (
      <div className="text-center p-4">
        <div className="w-8 h-8 rounded-full border-2 border-tech-neon border-t-transparent animate-spin mx-auto mb-2"></div>
        <p className="text-sm text-tech-glow">Loading sensor data...</p>
      </div>
    )
  }

  if (!sensorData) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="text-center p-6">
          <p className="text-sm text-tech-glow/70">No sensor data available</p>
        </CardContent>
      </Card>
    )
  }

  const getBatteryColor = (level: number) => {
    if (level > 70) return "text-green-500"
    if (level > 30) return "text-yellow-500"
    return "text-red-500"
  }

  return (
    <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-tech-glow text-base">Sensor Data</CardTitle>
            <CardDescription className="text-tech-glow/70 text-xs">ID: {sensorId}</CardDescription>
          </div>
          <Badge className="bg-tech-cyan text-white text-xs">
            {new Date(sensorData.timestamp).toLocaleTimeString()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center p-2 bg-tech-dark/50 rounded-lg">
            <Thermometer className="h-4 w-4 text-tech-neon mr-2" />
            <div>
              <p className="text-xs text-tech-glow/70">Temperature</p>
              <p className="text-sm font-medium text-tech-glow">
                {sensorData.temperature !== null ? `${sensorData.temperature}°C` : "N/A"}
              </p>
            </div>
          </div>
          <div className="flex items-center p-2 bg-tech-dark/50 rounded-lg">
            <Droplets className="h-4 w-4 text-tech-blue mr-2" />
            <div>
              <p className="text-xs text-tech-glow/70">Humidity</p>
              <p className="text-sm font-medium text-tech-glow">
                {sensorData.humidity !== null ? `${sensorData.humidity}%` : "N/A"}
              </p>
            </div>
          </div>
          <div className="flex items-center p-2 bg-tech-dark/50 rounded-lg">
            <Battery className={`h-4 w-4 mr-2 ${getBatteryColor(sensorData.battery_level || 0)}`} />
            <div>
              <p className="text-xs text-tech-glow/70">Battery</p>
              <p className="text-sm font-medium text-tech-glow">
                {sensorData.battery_level !== null ? `${sensorData.battery_level}%` : "N/A"}
              </p>
            </div>
          </div>
          <div className="flex items-center p-2 bg-tech-dark/50 rounded-lg">
            <MapPin className="h-4 w-4 text-tech-purple mr-2" />
            <div>
              <p className="text-xs text-tech-glow/70">Location</p>
              <p className="text-sm font-medium text-tech-glow truncate">
                {sensorData.location?.city ? `${sensorData.location.city}` : "N/A"}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
