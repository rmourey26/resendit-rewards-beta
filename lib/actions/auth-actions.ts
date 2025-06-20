"use server"

import { redirect } from "next/navigation"
import { createSupabaseServerClient } from "@/utils/supabase/server"
import { loginSchema, registerSchema } from "@/lib/validations/auth"
import { AuthError } from "@supabase/supabase-js"

export type ActionResult<T = any> = {
  success: boolean
  data?: T
  error?: string
  fieldErrors?: Record<string, string[]>
}

function isRedirectError(error: any): boolean {
  return (
    (typeof error?.digest === "string" && error.digest.startsWith("NEXT_REDIRECT")) ||
    (typeof error?.message === "string" && (error.message.includes("NEXT_REDIRECT") || error.message === "Redirect")) ||
    error?.name === "NEXT_REDIRECT"
  )
}

export async function signInAction(prevState: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const rawData = Object.fromEntries(formData.entries())
    const validationResult = loginSchema.safeParse(rawData)

    if (!validationResult.success) {
      return {
        success: false,
        fieldErrors: validationResult.error.flatten().fieldErrors,
      }
    }

    const { email, password } = validationResult.data
    const supabase = await createSupabaseServerClient()

    console.log("Attempting sign in for:", email)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error("Sign-in error:", error.message)
      return {
        success: false,
        error: "Invalid email or password. Please try again.",
      }
    }

    if (!data.session) {
      console.error("No session created after sign in")
      return {
        success: false,
        error: "Failed to create session. Please try again.",
      }
    }

    console.log("Sign in successful for:", email)

    // Redirect to dashboard
    redirect("/dashboard")
  } catch (error: any) {
    if (isRedirectError(error)) {
      throw error
    }
    console.error("Sign in action exception:", error)
    return {
      success: false,
      error: "An unexpected error occurred. Please try again.",
    }
  }
}

export async function signUpAction(prevState: ActionResult, formData: FormData): Promise<ActionResult> {
  try {
    const rawData = Object.fromEntries(formData.entries())
    const validationResult = registerSchema.safeParse(rawData)

    if (!validationResult.success) {
      return {
        success: false,
        fieldErrors: validationResult.error.flatten().fieldErrors,
      }
    }

    const { email, password } = validationResult.data
    const supabase = await createSupabaseServerClient()

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    })

    if (error) {
      if (error instanceof AuthError && error.message.includes("User already registered")) {
        return {
          success: false,
          error: "An account with this email already exists. Please sign in instead.",
        }
      }
      console.error("Sign-up error:", error.message)
      return {
        success: false,
        error: "An error occurred during registration. Please try again.",
      }
    }

    redirect("/verify-email")
  } catch (error: any) {
    if (isRedirectError(error)) {
      throw error
    }
    console.error("Sign up action exception:", error)
    return {
      success: false,
      error: "An unexpected error occurred during registration.",
    }
  }
}

export async function signOut() {
  try {
    const supabase = await createSupabaseServerClient()
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error("Sign-out error:", error.message)
    }

    redirect("/login")
  } catch (error: any) {
    if (isRedirectError(error)) {
      throw error
    }
    console.error("Sign out action exception:", error)
    redirect("/login")
  }
}
