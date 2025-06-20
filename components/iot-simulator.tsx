"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Thermometer, Droplets, Battery, MapPin, Package, AlertTriangle, CheckCircle2 } from "lucide-react"
import {
  sendIoTEvent,
  getIoTSensorHistory,
  getPackageWithSensor,
  type SimulationEvent,
} from "@/services/iot-simulation-service"
import { useToast } from "@/hooks/use-toast"

interface IoTSimulatorProps {
  userId: string
}

export function IoTSimulator({ userId }: IoTSimulatorProps) {
  const [packages, setPackages] = useState<any[]>([])
  const [selectedPackage, setSelectedPackage] = useState<any>(null)
  const [sensorHistory, setSensorHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [eventType, setEventType] = useState<SimulationEvent["type"]>("temperature")
  const [eventValue, setEventValue] = useState<number>(25)
  const [locationCity, setLocationCity] = useState<string>("San Francisco")
  const [locationState, setLocationState] = useState<string>("CA")
  const [isPickupEvent, setIsPickupEvent] = useState<boolean>(false)
  const [isDeliveryEvent, setIsDeliveryEvent] = useState<boolean>(false)
  const [simulationResult, setSimulationResult] = useState<any>(null)
  const { toast } = useToast()

  useEffect(() => {
    const fetchPackages = async () => {
      setLoading(true)
      try {
        const data = await getPackageWithSensor(userId)
        setPackages(data)
        if (data.length > 0) {
          setSelectedPackage(data[0])
          fetchSensorHistory(data[0].iot_sensor_id)
        }
      } catch (error) {
        console.error("Error fetching packages:", error)
        toast({
          title: "Error",
          description: "Failed to fetch packages with IoT sensors",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchPackages()
  }, [userId, toast])

  const fetchSensorHistory = async (sensorId: string) => {
    try {
      const data = await getIoTSensorHistory(sensorId)
      setSensorHistory(data)
    } catch (error) {
      console.error("Error fetching sensor history:", error)
    }
  }

  const handlePackageChange = (packageId: string) => {
    const pkg = packages.find((p) => p.id === packageId)
    setSelectedPackage(pkg)
    if (pkg?.iot_sensor_id) {
      fetchSensorHistory(pkg.iot_sensor_id)
    }
  }

  const handleEventTypeChange = (type: SimulationEvent["type"]) => {
    setEventType(type)
    // Reset pickup/delivery flags when changing event type
    if (type !== "location") {
      setIsPickupEvent(false)
      setIsDeliveryEvent(false)
    }

    // Set default values based on event type
    switch (type) {
      case "temperature":
        setEventValue(25)
        break
      case "humidity":
        setEventValue(50)
        break
      case "battery":
        setEventValue(85)
        break
      default:
        setEventValue(0)
    }
  }

  const handleSubmit = async () => {
    if (!selectedPackage) return

    setSubmitting(true)
    setSimulationResult(null)

    try {
      const event: SimulationEvent = {
        type: eventType,
      }

      // Add appropriate data based on event type
      if (eventType === "temperature" || eventType === "humidity" || eventType === "battery") {
        event.value = eventValue
      } else if (eventType === "damage") {
        event.value = 1 // Damage level
      }

      // Add location data if it's a location event
      if (eventType === "location" || isPickupEvent || isDeliveryEvent) {
        event.type = "location"
        event.location = {
          latitude: 37.7749 + (Math.random() * 2 - 1), // Random variation around San Francisco
          longitude: -122.4194 + (Math.random() * 2 - 1),
          city: locationCity,
          state: locationState,
        }

        // Add event type for pickup or delivery
        if (isPickupEvent) {
          event.location.event = "pickup"
        } else if (isDeliveryEvent) {
          event.location.event = "delivery"
        }
      }

      const result = await sendIoTEvent(selectedPackage.iot_sensor_id, selectedPackage.id, event)
      setSimulationResult(result)

      if (result.success) {
        toast({
          title: "Event Sent",
          description: result.message,
          variant: "default",
        })

        // Refresh sensor history
        fetchSensorHistory(selectedPackage.iot_sensor_id)
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error sending event:", error)
      toast({
        title: "Error",
        description: "Failed to send IoT event",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const getEventIcon = (type: string) => {
    switch (type) {
      case "temperature":
        return <Thermometer className="h-4 w-4 text-tech-neon" />
      case "humidity":
        return <Droplets className="h-4 w-4 text-tech-blue" />
      case "battery":
        return <Battery className="h-4 w-4 text-tech-green" />
      case "location":
        return <MapPin className="h-4 w-4 text-tech-purple" />
      case "damage":
        return <AlertTriangle className="h-4 w-4 text-destructive" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="p-6 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-tech-neon border-t-transparent animate-spin mx-auto mb-2"></div>
          <p className="text-tech-glow">Loading IoT simulator...</p>
        </CardContent>
      </Card>
    )
  }

  if (packages.length === 0) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="p-6 text-center">
          <Package className="h-16 w-16 text-tech-glow/30 mx-auto mb-4" />
          <p className="text-lg font-medium text-tech-glow">No Packages with IoT Sensors</p>
          <p className="text-sm text-tech-glow/70 mt-2">
            You don't have any packages with IoT sensors attached. Try logging in with a different test user.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/10 via-tech-blue/5 to-transparent"></div>
      <CardHeader className="relative z-10">
        <CardTitle className="text-tech-glow flex items-center">
          <Package className="h-5 w-5 mr-2 text-brand-green" />
          IoT Sensor Simulator
        </CardTitle>
        <CardDescription className="text-tech-glow/70">
          Simulate IoT sensor events to trigger package status changes and payments
        </CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        <Tabs defaultValue="simulate" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 bg-tech-dark border border-tech-indigo/30">
            <TabsTrigger
              value="simulate"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
            >
              Simulate Events
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
            >
              Sensor History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="simulate" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="package-select" className="text-tech-glow">
                  Select Package
                </Label>
                <Select value={selectedPackage?.id} onValueChange={handlePackageChange}>
                  <SelectTrigger className="bg-tech-dark/50 border-tech-indigo/30 focus:border-tech-cyan focus:ring-tech-cyan">
                    <SelectValue placeholder="Select a package" />
                  </SelectTrigger>
                  <SelectContent className="bg-tech-dark border-tech-indigo/30">
                    {packages.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id} className="text-tech-glow">
                        {pkg.name} ({pkg.package_id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedPackage && (
                <>
                  <div className="p-3 bg-tech-dark/50 rounded-lg border border-tech-indigo/30">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-tech-glow">Package Status:</span>
                      <Badge
                        className={`
                          ${selectedPackage.status === "active" ? "bg-tech-blue" : ""}
                          ${selectedPackage.status === "pending_return" ? "bg-tech-purple" : ""}
                          ${selectedPackage.status === "in_transit_return" ? "bg-tech-indigo" : ""}
                          ${selectedPackage.status === "returned" ? "bg-brand-green" : ""}
                          text-white
                        `}
                      >
                        {selectedPackage.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-tech-glow">Sensor ID:</span>
                      <span className="text-sm text-tech-glow/70">{selectedPackage.iot_sensor_id}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="event-type" className="text-tech-glow">
                      Event Type
                    </Label>
                    <Select
                      value={eventType}
                      onValueChange={(value) => handleEventTypeChange(value as SimulationEvent["type"])}
                    >
                      <SelectTrigger className="bg-tech-dark/50 border-tech-indigo/30 focus:border-tech-cyan focus:ring-tech-cyan">
                        <SelectValue placeholder="Select event type" />
                      </SelectTrigger>
                      <SelectContent className="bg-tech-dark border-tech-indigo/30">
                        <SelectItem value="temperature" className="text-tech-glow">
                          Temperature
                        </SelectItem>
                        <SelectItem value="humidity" className="text-tech-glow">
                          Humidity
                        </SelectItem>
                        <SelectItem value="battery" className="text-tech-glow">
                          Battery Level
                        </SelectItem>
                        <SelectItem value="location" className="text-tech-glow">
                          Location Update
                        </SelectItem>
                        <SelectItem value="damage" className="text-tech-glow">
                          Damage Report
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {(eventType === "temperature" || eventType === "humidity" || eventType === "battery") && (
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <Label htmlFor="event-value" className="text-tech-glow">
                          {eventType === "temperature"
                            ? "Temperature (°C)"
                            : eventType === "humidity"
                              ? "Humidity (%)"
                              : "Battery Level (%)"}
                        </Label>
                        <span className="text-tech-glow">{eventValue}</span>
                      </div>
                      <Slider
                        id="event-value"
                        min={eventType === "temperature" ? -10 : 0}
                        max={eventType === "temperature" ? 50 : 100}
                        step={1}
                        value={[eventValue]}
                        onValueChange={(value) => setEventValue(value[0])}
                        className="py-4"
                      />
                    </div>
                  )}

                  {eventType === "location" && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="location-city" className="text-tech-glow">
                            City
                          </Label>
                          <Input
                            id="location-city"
                            value={locationCity}
                            onChange={(e) => setLocationCity(e.target.value)}
                            className="bg-tech-dark/50 border-tech-indigo/30 focus:border-tech-cyan focus:ring-tech-cyan"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="location-state" className="text-tech-glow">
                            State
                          </Label>
                          <Input
                            id="location-state"
                            value={locationState}
                            onChange={(e) => setLocationState(e.target.value)}
                            className="bg-tech-dark/50 border-tech-indigo/30 focus:border-tech-cyan focus:ring-tech-cyan"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="pickup-event" className="text-tech-glow cursor-pointer">
                            Trigger Pickup Event
                          </Label>
                          <Switch
                            id="pickup-event"
                            checked={isPickupEvent}
                            onCheckedChange={(checked) => {
                              setIsPickupEvent(checked)
                              if (checked) setIsDeliveryEvent(false)
                            }}
                          />
                        </div>
                        {isPickupEvent && selectedPackage.status !== "pending_return" && (
                          <p className="text-xs text-amber-400">
                            Note: Pickup events only trigger payments when package status is "pending_return"
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="delivery-event" className="text-tech-glow cursor-pointer">
                            Trigger Delivery Event
                          </Label>
                          <Switch
                            id="delivery-event"
                            checked={isDeliveryEvent}
                            onCheckedChange={(checked) => {
                              setIsDeliveryEvent(checked)
                              if (checked) setIsPickupEvent(false)
                            }}
                          />
                        </div>
                        {isDeliveryEvent && selectedPackage.status !== "in_transit_return" && (
                          <p className="text-xs text-amber-400">
                            Note: Delivery events only complete returns when package status is "in_transit_return"
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {simulationResult && (
                    <Alert
                      className={
                        simulationResult.success
                          ? "bg-brand-green/20 border-brand-green/30"
                          : "bg-destructive/20 border-destructive/30"
                      }
                    >
                      <CheckCircle2 className="h-4 w-4 text-brand-green" />
                      <AlertTitle className="text-tech-glow">Simulation Result</AlertTitle>
                      <AlertDescription className="text-tech-glow/70">
                        {simulationResult.message}
                        {simulationResult.paymentTriggered && (
                          <div className="mt-2 p-2 bg-tech-dark/50 rounded border border-tech-indigo/30">
                            <p className="text-sm font-medium text-brand-green">Payment Processed!</p>
                            <p className="text-xs text-tech-glow/70">
                              Amount: {simulationResult.transactionData?.amount} SUI
                            </p>
                            <p className="text-xs text-tech-glow/70">
                              Transaction: {simulationResult.transactionData?.transaction_hash.substring(0, 10)}...
                            </p>
                          </div>
                        )}
                      </AlertDescription>
                    </Alert>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="history">
            {sensorHistory.length === 0 ? (
              <div className="text-center p-4">
                <p className="text-tech-glow">No sensor history available</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {sensorHistory.map((event) => (
                  <div
                    key={event.id}
                    className="p-3 bg-tech-dark/50 rounded-lg border border-tech-indigo/30 flex items-start"
                  >
                    <div className="mr-3 mt-1">
                      {event.temperature !== null ? (
                        <Thermometer className="h-4 w-4 text-tech-neon" />
                      ) : event.humidity !== null ? (
                        <Droplets className="h-4 w-4 text-tech-blue" />
                      ) : event.battery_level !== null ? (
                        <Battery className="h-4 w-4 text-tech-green" />
                      ) : event.location ? (
                        <MapPin className="h-4 w-4 text-tech-purple" />
                      ) : (
                        <Package className="h-4 w-4 text-tech-glow" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          {event.temperature !== null && (
                            <p className="text-sm font-medium text-tech-glow">Temperature: {event.temperature}°C</p>
                          )}
                          {event.humidity !== null && (
                            <p className="text-sm font-medium text-tech-glow">Humidity: {event.humidity}%</p>
                          )}
                          {event.battery_level !== null && (
                            <p className="text-sm font-medium text-tech-glow">Battery: {event.battery_level}%</p>
                          )}
                          {event.location && (
                            <p className="text-sm font-medium text-tech-glow">
                              Location: {event.location.city}, {event.location.state}
                              {event.location.event && (
                                <span className="ml-1 text-brand-green">({event.location.event})</span>
                              )}
                            </p>
                          )}
                        </div>
                        <span className="text-xs text-tech-glow/50">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="relative z-10">
        <Button
          onClick={handleSubmit}
          disabled={!selectedPackage || submitting}
          className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></div>
              Processing...
            </>
          ) : (
            <>Send IoT Event</>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
