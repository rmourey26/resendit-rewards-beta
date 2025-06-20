// No changes from the previous version, assuming it already uses useActionState
// and correctly maps form fields to the signUpAction.
// For brevity, it's not repeated here but assume it's the same as v57.
"use client"

import { useActionState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signUpAction, type ActionResult } from "@/lib/actions/auth-actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { UserPlus } from "lucide-react"

const initialRegisterState: ActionResult = { success: false }

export default function RegisterPage() {
  const router = useRouter()
  const [registerState, formAction, isPending] = useActionState(signUpAction, initialRegisterState)

  useEffect(() => {
    if (registerState.success) {
      // Server action now handles redirect (e.g., to /verify-email)
      // router.push("/verify-email"); // Or whatever the next step is
    }
  }, [registerState.success, router])

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Create an Account</CardTitle>
          <CardDescription>Join our platform to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-6">
            {registerState.error && !registerState.fieldErrors && (
              <Alert variant="destructive">
                <UserPlus className="h-4 w-4" />
                <AlertTitle>Registration Failed</AlertTitle>
                <AlertDescription>{registerState.error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className={registerState.fieldErrors?.email ? "border-destructive" : ""}
              />
              {registerState.fieldErrors?.email && (
                <p className="text-sm text-destructive">{registerState.fieldErrors.email[0]}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="•••••••• (min. 8 characters)"
                required
                className={registerState.fieldErrors?.password ? "border-destructive" : ""}
              />
              {registerState.fieldErrors?.password && (
                <p className="text-sm text-destructive">{registerState.fieldErrors.password[0]}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                required
                className={registerState.fieldErrors?.confirmPassword ? "border-destructive" : ""}
              />
              {registerState.fieldErrors?.confirmPassword && (
                <p className="text-sm text-destructive">{registerState.fieldErrors.confirmPassword[0]}</p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? "Creating Account..." : "Create Account"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            <p>
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
        <CardFooter className="text-center text-xs text-muted-foreground">
          <p>By creating an account, you agree to our Terms of Service.</p>
        </CardFooter>
      </Card>
    </div>
  )
}
