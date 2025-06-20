import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Image from "next/image"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-tech-dark golden-grid fibonacci-overlay">
      <div className="absolute inset-0 bg-gradient-radial from-brand-green/10 via-transparent to-transparent opacity-70"></div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center">
          <div className="flex justify-center items-center mb-4">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/resendit-transparent-8Ri0vfCZrSEziJbYRBeHH9vTvZLgME.png"
              alt="Resend-it Logo"
              width={200}
              height={60}
              className="animate-pulse"
            />
          </div>
          <p className="mt-2 text-lg text-tech-mint">Sustainable packaging with blockchain rewards</p>
        </div>

        <Card className="w-full border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-center text-2xl text-white glow-text">Welcome to Resend-it Rewards</CardTitle>
            <CardDescription className="text-center text-tech-mint">
              Track your reusable packaging and earn rewards when you return them
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              asChild
              className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
            >
              <Link href="/login">Login</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full border-tech-green text-tech-mint hover:bg-tech-green/20 transition-all duration-300"
            >
              <Link href="/register">Create Account</Link>
            </Button>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-tech-mint/80 mt-8 space-y-1">
          <div className="flex items-center justify-center space-x-2">
            <div className="h-1 w-1 rounded-full bg-brand-green animate-pulse"></div>
            <p>Powered by Sui Blockchain</p>
            <div className="h-1 w-1 rounded-full bg-brand-green animate-pulse"></div>
          </div>
          <p className="text-tech-mint/60">Secure • Sustainable • Rewarding</p>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="fixed bottom-0 left-0 w-full h-1 bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end"></div>
      <div className="fixed top-10 left-10 w-20 h-20 rounded-full bg-tech-green/10 blur-3xl"></div>
      <div className="fixed bottom-10 right-10 w-32 h-32 rounded-full bg-tech-emerald/10 blur-3xl"></div>
    </main>
  )
}
