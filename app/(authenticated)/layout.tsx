import type React from "react"
import { requireAuth } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  try {
    // This will redirect to login if not authenticated
    await requireAuth()

    return <>{children}</>
  } catch (error) {
    // If requireAuth throws, redirect to login
    redirect("/login")
  }
}
