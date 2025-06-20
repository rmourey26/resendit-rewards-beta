"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { VerificationStatus } from "@/components/verification-status"
import { createClientSupabaseClient } from "@/lib/supabase/client"

export default function VerifyEmailPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isVerified, setIsVerified] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClientSupabaseClient()
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (!session) {
        router.push("/login")
        return
      }

      setUser(session.user)

      // Check if email is verified
      setIsVerified(session.user.email_confirmed_at !== null)
      setLoading(false)
    }

    checkAuth()

    // Set up auth state listener
    const supabase = createClientSupabaseClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        router.push("/login")
      } else if (event === "USER_UPDATED" && session) {
        setUser(session.user)
        setIsVerified(session.user.email_confirmed_at !== null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [router])

  // Function to check verification status
  const checkVerificationStatus = async () => {
    setLoading(true)
    const supabase = createClientSupabaseClient()

    // Refresh the session to get the latest user data
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (session?.user) {
      setIsVerified(session.user.email_confirmed_at !== null)
    }

    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-tech-dark">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-tech-green border-t-transparent animate-spin mb-4"></div>
          <p className="text-tech-mint">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-tech-dark golden-grid fibonacci-overlay p-4">
      <div className="absolute inset-0 bg-gradient-radial from-brand-green/10 via-transparent to-transparent opacity-50"></div>

      <div className="container mx-auto max-w-md relative z-10">
        <Button asChild variant="ghost" className="mb-6 text-tech-mint hover:text-tech-emerald hover:bg-tech-dark/50">
          <Link href="/dashboard">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>

        <h1 className="text-2xl font-bold mb-6 text-white glow-text">Email Verification</h1>

        <VerificationStatus email={user?.email || ""} isVerified={isVerified} />

        <div className="mt-6 flex justify-between">
          <Button
            variant="outline"
            className="border-tech-green text-tech-mint hover:bg-tech-green/20"
            onClick={checkVerificationStatus}
          >
            Check Status
          </Button>

          <Button
            asChild
            className="bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
          >
            <Link href="/dashboard">Continue to Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
