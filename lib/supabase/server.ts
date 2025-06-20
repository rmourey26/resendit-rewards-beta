import "server-only"
import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/utils/supabase/server"

export async function getSupabaseUser() {
  try {
    const supabase = await createSupabaseServerClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError) {
      console.error("Error getting user:", userError.message)
      return null
    }

    if (!user) {
      console.log("No user found")
      return null
    }

    return user
  } catch (error) {
    console.error("Exception in getSupabaseUser:", error)
    return null
  }
}

export async function getSupabaseSession() {
  try {
    const supabase = await createSupabaseServerClient()

    const {
      data: { session },
      error,
    } = await supabase.auth.getSession()

    if (error) {
      console.error("Error getting session:", error.message)
      return null
    }

    return session
  } catch (error) {
    console.error("Exception in getSupabaseSession:", error)
    return null
  }
}

// Fixed requireAuth - removed try-catch around redirect calls
export async function requireAuth() {
  const user = await getSupabaseUser()

  if (!user) {
    console.log("requireAuth: No user found, redirecting to login")
    redirect("/login")
  }

  console.log("requireAuth: User authenticated:", user.email)
  return user
}

// Helper function to check if user is authenticated without redirecting
export async function getCurrentUser() {
  return await getSupabaseUser()
}

// Helper function to verify authentication status
export async function isAuthenticated(): Promise<boolean> {
  const user = await getSupabaseUser()
  return !!user
}

// Legacy export for backward compatibility
export const createServerSupabaseClient = createSupabaseServerClient
