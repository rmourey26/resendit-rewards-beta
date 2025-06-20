import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { PackageList } from "@/components/package-list"
import { WalletCard } from "@/components/wallet-card"
import { UserProfile } from "@/components/user-profile"
import { DashboardActions } from "@/components/dashboard-actions"
import Image from "next/image"
import Link from "next/link"
import { getCurrentUser } from "@/lib/supabase/server"
import { signOut } from "@/lib/actions/auth-actions"
import { CheckCircle } from "lucide-react"
import { SuiTransactionHistory } from "@/components/sui-transaction-history"
import { redirect } from "next/navigation"

// Force dynamic rendering
export const dynamic = "force-dynamic"

export default async function Dashboard({
  searchParams,
}: {
  searchParams: { tab?: string; verified?: string }
}) {
  // Get user without requireAuth to avoid redirect issues during build
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  const tabParam = searchParams.tab || "packages"
  const verified = searchParams.verified === "true"

  return (
    <div className="min-h-screen bg-tech-dark golden-grid fibonacci-overlay">
      <div className="absolute inset-0 bg-gradient-radial from-brand-green/10 via-transparent to-transparent opacity-50"></div>

      <header className="border-b border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
        <div className="container mx-auto p-4 flex justify-between items-center">
          <div className="flex items-center">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/resendit-transparent-8Ri0vfCZrSEziJbYRBeHH9vTvZLgME.png"
              alt="Resend-it Logo"
              width={120}
              height={36}
            />
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-brand-green animate-pulse"></div>
            <span className="text-tech-mint text-sm">Connected as {user.email}</span>
            <form action={signOut}>
              <Button variant="ghost" size="sm" type="submit" className="ml-4 text-tech-mint hover:text-tech-emerald">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {verified && (
        <div className="container mx-auto px-4 py-2 mt-2">
          <div className="bg-brand-green/20 border border-brand-green/30 rounded-md p-3 flex items-center">
            <CheckCircle className="h-5 w-5 text-brand-green mr-2" />
            <p className="text-tech-mint">Your email has been successfully verified!</p>
          </div>
        </div>
      )}

      <main className="container mx-auto p-4 relative z-10">
        <h1 className="text-2xl font-bold mb-6 text-white glow-text">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
            <WalletCard userId={user.id} />

            <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-tech-mint">Active Packages</CardTitle>
                <CardDescription className="text-tech-mint/70">Your packages in circulation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white glow-text">12</div>
                <Button
                  variant="outline"
                  className="mt-4 w-full border-tech-green text-tech-mint hover:bg-tech-green/20"
                  asChild
                >
                  <Link href="/dashboard?tab=packages">View All</Link>
                </Button>
              </CardContent>
            </Card>

            <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-tech-mint">Total Rewards</CardTitle>
                <CardDescription className="text-tech-mint/70">SUI earned from returns</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white glow-text">245 SUI</div>
                <Button
                  variant="outline"
                  className="mt-4 w-full border-tech-green text-tech-mint hover:bg-tech-green/20"
                  asChild
                >
                  <Link href="/dashboard?tab=transactions">View History</Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-1">
            <UserProfile userId={user.id} />
          </div>
        </div>

        <div className="mb-6">
          <DashboardActions />
        </div>

        <Tabs defaultValue={tabParam} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 bg-tech-dark border border-tech-green/30">
            <TabsTrigger
              value="packages"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
              asChild
            >
              <Link href="/dashboard?tab=packages">My Packages</Link>
            </TabsTrigger>
            <TabsTrigger
              value="returns"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
              asChild
            >
              <Link href="/dashboard?tab=returns">Returns</Link>
            </TabsTrigger>
            <TabsTrigger
              value="transactions"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-gradient-start data-[state=active]:to-gradient-mid data-[state=active]:text-white"
              asChild
            >
              <Link href="/dashboard?tab=transactions">Transactions</Link>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="packages" className="mt-6">
            <PackageList userId={user.id} status="active" />
          </TabsContent>

          <TabsContent value="returns" className="mt-6">
            <PackageList userId={user.id} status="pending_return" />
          </TabsContent>

          <TabsContent value="transactions" className="mt-6">
            <SuiTransactionHistory />
          </TabsContent>
        </Tabs>
      </main>

      {/* Decorative elements */}
      <div className="fixed bottom-0 left-0 w-full h-1 bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end"></div>
    </div>
  )
}
