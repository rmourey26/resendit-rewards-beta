"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { LogOut, User, CheckCircle, AlertCircle } from "lucide-react"
import { supabaseClient } from "@/app/api/supabase/client"
import { signOut } from "@/lib/actions/auth-actions"
import Link from "next/link"

interface UserProfileProps {
  userId: string
}

export function UserProfile({ userId }: UserProfileProps) {
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isVerified, setIsVerified] = useState(false)

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const {
          data: { user },
        } = await supabaseClient.auth.getUser()

        if (user) {
          setUserData(user)
          setIsVerified(user.email_confirmed_at !== null)
        }
      } catch (error) {
        console.error("Error fetching user data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [userId])

  if (loading) {
    return (
      <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-tech-dark/50 animate-pulse"></div>
            <div className="space-y-2">
              <div className="h-4 w-24 bg-tech-dark/50 rounded animate-pulse"></div>
              <div className="h-3 w-32 bg-tech-dark/50 rounded animate-pulse"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border border-tech-indigo/30 bg-tech-darker/80 backdrop-blur-sm overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/10 via-tech-blue/5 to-transparent"></div>
      <CardHeader className="relative z-10 pb-2">
        <CardTitle className="text-tech-glow text-lg">User Profile</CardTitle>
        <CardDescription className="text-tech-glow/70">Your account information</CardDescription>
      </CardHeader>
      <CardContent className="relative z-10 pt-0">
        <div className="flex items-center space-x-4 mb-4">
          <Avatar className="h-12 w-12 border-2 border-tech-indigo">
            <AvatarImage src={userData?.user_metadata?.avatar_url || "/placeholder.svg"} />
            <AvatarFallback className="bg-gradient-to-br from-tech-purple to-tech-blue text-white">
              {userData?.email?.charAt(0).toUpperCase() || <User className="h-6 w-6" />}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-white font-medium">{userData?.user_metadata?.name || userData?.email}</p>
            <p className="text-sm text-tech-glow/70">{userData?.email}</p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-tech-glow/70">User ID:</span>
            <span className="text-tech-glow font-mono text-xs truncate max-w-[180px]">{userData?.id}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-tech-glow/70">Created:</span>
            <span className="text-tech-glow">
              {userData?.created_at ? new Date(userData.created_at).toLocaleDateString() : "N/A"}
            </span>
          </div>
          <div className="flex justify-between text-sm items-center">
            <span className="text-tech-glow/70">Email Status:</span>
            {isVerified ? (
              <span className="text-tech-glow flex items-center">
                <CheckCircle className="h-3 w-3 mr-1 text-brand-green" /> Verified
              </span>
            ) : (
              <Link href="/verify-email" className="text-tech-glow flex items-center hover:text-tech-neon">
                <AlertCircle className="h-3 w-3 mr-1 text-amber-500" /> Verify Now
              </Link>
            )}
          </div>
        </div>

        <form action={signOut}>
          <Button
            type="submit"
            variant="outline"
            className="w-full border-tech-indigo text-tech-neon hover:bg-tech-indigo/20"
          >
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
