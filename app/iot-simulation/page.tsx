"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { IoTSimulator } from "@/components/iot-simulator"
import { supabaseClient } from "@/lib/supabase/client"

export default function IoTSimulationPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession()

      if (session?.user) {
        setUser(session.user)
      } else {
        // Redirect to login if no session
        router.push("/login")
      }

      setLoading(false)
    }

    getUser()

    const { data: authListener } = supabaseClient.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user)
      } else {
        setUser(null)
        router.push("/login")
      }
      setLoading(false)
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-tech-dark">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-tech-neon border-t-transparent animate-spin mb-4"></div>
          <p className="text-tech-glow">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // We're redirecting in the useEffect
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

        <h1 className="text-2xl font-bold mb-6 text-white glow-text">IoT Sensor Simulation</h1>

        <div className="grid grid-cols-1 gap-6">
          <IoTSimulator userId={user.id} />
        </div>
      </div>
    </div>
  )
}
