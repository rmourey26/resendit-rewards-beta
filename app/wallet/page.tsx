import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft } from "lucide-react"
import { getCurrentUser } from "@/lib/supabase/server"
import { WalletClient } from "@/components/wallet-client"
import { redirect } from "next/navigation"

// Force dynamic rendering
export const dynamic = "force-dynamic"

export default async function WalletPage() {
  // Get user data server-side
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-tech-dark golden-grid fibonacci-overlay p-4">
      <div className="absolute inset-0 bg-gradient-radial from-brand-green/10 via-transparent to-transparent opacity-50"></div>

      <div className="container mx-auto max-w-4xl relative z-10">
        <Button asChild variant="ghost" className="mb-6 text-tech-mint hover:text-tech-emerald hover:bg-tech-dark/50">
          <Link href="/dashboard">
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>

        <h1 className="text-2xl font-bold mb-6 text-white glow-text">Sui Wallet</h1>

        <WalletClient initialUser={user} />
      </div>
    </div>
  )
}
