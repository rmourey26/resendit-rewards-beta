"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { InfoIcon, Loader2, Eye, EyeOff } from "lucide-react"
import { signInAction, type ActionResult } from "@/lib/actions/auth-actions"
import { useSearchParams } from "next/navigation"

// Properly initialize the state with all required properties
const initialState: ActionResult = {
  success: false,
  error: undefined,
  fieldErrors: undefined,
  data: undefined,
}

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(signInAction, initialState)
  const [showPassword, setShowPassword] = useState(false)
  const [defaultEmail, setDefaultEmail] = useState("")
  const [defaultPassword, setDefaultPassword] = useState("")

  const searchParams = useSearchParams()
  const redirectedFrom = searchParams.get("redirectedFrom")

  const fillTestUser = (userEmail: string) => {
    setDefaultEmail(userEmail)
    setDefaultPassword("password123")
  }

  // Safe getter functions to handle undefined state
  const getFieldError = (field: string) => state?.fieldErrors?.[field]?.[0]
  const hasError = state?.error && !state?.fieldErrors
  const hasFieldErrors = state?.fieldErrors && Object.keys(state.fieldErrors).length > 0

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-tech-dark golden-grid fibonacci-overlay">
      <div className="absolute inset-0 bg-gradient-radial from-brand-green/20 via-transparent to-transparent opacity-70" />

      <Card className="w-full max-w-md border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm relative z-10">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/resendit-transparent-8Ri0vfCZrSEziJbYRBeHH9vTvZLgME.png"
              alt="Resend-it Logo"
              width={150}
              height={45}
            />
          </div>
          <CardTitle className="text-2xl text-center text-white glow-text">Welcome Back</CardTitle>
          <CardDescription className="text-center text-tech-mint">Sign in to your account to continue</CardDescription>
        </CardHeader>

        <form action={formAction}>
          <CardContent className="space-y-4">
            {/* Global error display with safe access */}
            {hasError && (
              <Alert variant="destructive">
                <InfoIcon className="h-4 w-4" />
                <AlertTitle>Sign In Failed</AlertTitle>
                <AlertDescription>{state.error}</AlertDescription>
              </Alert>
            )}

            {/* Test users section */}
            <Alert className="bg-tech-green/20 border-tech-green/30">
              <InfoIcon className="h-4 w-4 text-tech-mint" />
              <AlertTitle className="text-tech-mint">Test Users Available</AlertTitle>
              <AlertDescription className="text-tech-mint/70">
                <p className="mb-2">Click to use a test account:</p>
                <div className="space-y-1 text-sm">
                  <button
                    type="button"
                    onClick={() => fillTestUser("user1@example.com")}
                    className="block w-full text-left px-2 py-1 rounded hover:bg-tech-green/30 text-tech-mint"
                  >
                    user1@example.com (has packages and transactions)
                  </button>
                  <button
                    type="button"
                    onClick={() => fillTestUser("user2@example.com")}
                    className="block w-full text-left px-2 py-1 rounded hover:bg-tech-green/30 text-tech-mint"
                  >
                    user2@example.com (has different packages)
                  </button>
                  <button
                    type="button"
                    onClick={() => fillTestUser("user3@example.com")}
                    className="block w-full text-left px-2 py-1 rounded hover:bg-tech-green/30 text-tech-mint"
                  >
                    user3@example.com (new user)
                  </button>
                </div>
                <p className="mt-2 text-xs">Password for all test users: password123</p>
              </AlertDescription>
            </Alert>

            {/* Hidden field for redirect path */}
            {redirectedFrom && <input type="hidden" name="redirectTo" value={redirectedFrom} />}

            {/* Email field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-tech-mint">
                Email Address
              </Label>
              <Input
                key={`email-${defaultEmail}`}
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                defaultValue={defaultEmail}
                required
                disabled={isPending}
                className={`bg-tech-dark/50 border-tech-green/30 focus:border-tech-emerald focus:ring-tech-emerald ${
                  getFieldError("email") ? "border-destructive" : ""
                }`}
              />
              {getFieldError("email") && <p className="text-sm text-destructive">{getFieldError("email")}</p>}
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-tech-mint">
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-tech-mint hover:text-tech-emerald transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  key={`password-${defaultPassword}`}
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  defaultValue={defaultPassword}
                  required
                  disabled={isPending}
                  className={`bg-tech-dark/50 border-tech-green/30 focus:border-tech-emerald focus:ring-tech-emerald pr-10 ${
                    getFieldError("password") ? "border-destructive" : ""
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-tech-mint hover:text-tech-emerald"
                  disabled={isPending}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {getFieldError("password") && <p className="text-sm text-destructive">{getFieldError("password")}</p>}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-4">
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            <div className="text-center text-sm text-tech-mint">
              Don't have an account?{" "}
              <Link href="/register" className="text-tech-emerald hover:text-tech-teal font-medium transition-colors">
                Create account
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>

      {/* Decorative elements */}
      <div className="fixed bottom-0 left-0 w-full h-1 bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end"></div>
      <div className="fixed top-10 left-10 w-20 h-20 rounded-full bg-tech-green/10 blur-3xl"></div>
      <div className="fixed bottom-10 right-10 w-32 h-32 rounded-full bg-tech-emerald/10 blur-3xl"></div>
    </div>
  )
}
