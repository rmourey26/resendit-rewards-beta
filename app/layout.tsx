import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { SuiProvider } from "@/lib/sui/provider"
import { AuthProvider } from "@/lib/supabase/auth-provider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Resend-it Rewards - Sustainable Packaging with Blockchain Rewards",
  description: "Track your reusable packaging and earn rewards when you return them",
    generator: 'v0.dev'
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <SuiProvider>{children}</SuiProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
