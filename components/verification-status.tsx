"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, AlertCircle, Mail, Loader2 } from "lucide-react"
import { createClientSupabaseClient } from "@/lib/supabase/client"

interface VerificationStatusProps {
  email: string
  isVerified: boolean
}

export function VerificationStatus({ email, isVerified }: VerificationStatusProps) {
  const [isResending, setIsResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [resendError, setResendError] = useState<string | null>(null)

  const handleResendVerification = async () => {
    setIsResending(true)
    setResendSuccess(false)
    setResendError(null)

    try {
      const supabase = createClientSupabaseClient()
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
      })

      if (error) {
        throw error
      }

      setResendSuccess(true)
    } catch (error: any) {
      setResendError(error.message || "Failed to resend verification email")
    } finally {
      setIsResending(false)
    }
  }

  return (
    <Card className="border border-tech-green/30 bg-tech-darker/80 backdrop-blur-sm overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-tech-purple/10 via-tech-blue/5 to-transparent"></div>
      <CardHeader className="relative z-10">
        <CardTitle className="text-tech-mint flex items-center">
          {isVerified ? (
            <CheckCircle className="h-5 w-5 mr-2 text-brand-green" />
          ) : (
            <AlertCircle className="h-5 w-5 mr-2 text-amber-500" />
          )}
          Email Verification
        </CardTitle>
        <CardDescription className="text-tech-mint/70">
          {isVerified ? "Your email has been verified" : "Please verify your email address to access all features"}
        </CardDescription>
      </CardHeader>
      <CardContent className="relative z-10">
        {isVerified ? (
          <Alert className="bg-brand-green/20 border-brand-green/30">
            <CheckCircle className="h-4 w-4 text-brand-green" />
            <AlertTitle className="text-tech-mint">Verified</AlertTitle>
            <AlertDescription className="text-tech-mint/70">
              Your email address ({email}) has been successfully verified.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="bg-amber-500/20 border-amber-500/30">
            <AlertCircle className="h-4 w-4 text-amber-500" />
            <AlertTitle className="text-tech-mint">Verification Required</AlertTitle>
            <AlertDescription className="text-tech-mint/70">
              We've sent a verification email to {email}. Please check your inbox and click the verification link.
            </AlertDescription>
          </Alert>
        )}

        {resendSuccess && (
          <Alert className="mt-4 bg-brand-green/20 border-brand-green/30">
            <CheckCircle className="h-4 w-4 text-brand-green" />
            <AlertTitle className="text-tech-mint">Email Sent</AlertTitle>
            <AlertDescription className="text-tech-mint/70">
              A new verification email has been sent to your inbox.
            </AlertDescription>
          </Alert>
        )}

        {resendError && (
          <Alert className="mt-4 bg-destructive/20 border-destructive/30">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <AlertTitle className="text-destructive">Error</AlertTitle>
            <AlertDescription className="text-destructive/90">{resendError}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="relative z-10">
        {!isVerified && (
          <Button
            onClick={handleResendVerification}
            disabled={isResending}
            className="w-full bg-gradient-to-r from-gradient-start via-gradient-mid to-gradient-end hover:opacity-90 transition-all duration-300"
          >
            {isResending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending...
              </>
            ) : (
              <>
                <Mail className="mr-2 h-4 w-4" /> Resend Verification Email
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
