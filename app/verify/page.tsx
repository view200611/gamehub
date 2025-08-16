"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

export default function VerifyEmail() {
  const [verificationStatus, setVerificationStatus] = useState<"loading" | "success" | "error">("loading")
  const [message, setMessage] = useState("")
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const handleEmailVerification = async () => {
      const token_hash = searchParams.get("token_hash")
      const type = searchParams.get("type")

      if (token_hash && type === "email") {
        try {
          const { error } = await supabase.auth.verifyOtp({
            token_hash,
            type: "email",
          })

          if (error) {
            setVerificationStatus("error")
            setMessage(error.message)
          } else {
            setVerificationStatus("success")
            setMessage("Your email has been verified successfully!")
            // Redirect to dashboard after 3 seconds
            setTimeout(() => {
              router.push("/dashboard")
            }, 3000)
          }
        } catch (error) {
          setVerificationStatus("error")
          setMessage("An unexpected error occurred during verification.")
        }
      } else {
        setVerificationStatus("error")
        setMessage("Invalid verification link.")
      }
    }

    handleEmailVerification()
  }, [searchParams, router])

  const handleBackToLogin = () => {
    router.push("/")
  }

  return (
    <div className="gradient-bg flex items-center justify-center p-4 min-h-screen">
      <div className="w-full max-w-md">
        <Card className="glass-card border-white/20">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {verificationStatus === "loading" && <Loader2 className="h-12 w-12 text-white animate-spin" />}
              {verificationStatus === "success" && <CheckCircle className="h-12 w-12 text-green-400" />}
              {verificationStatus === "error" && <XCircle className="h-12 w-12 text-red-400" />}
            </div>
            <CardTitle className="text-2xl text-white font-sans">
              {verificationStatus === "loading" && "Verifying Email..."}
              {verificationStatus === "success" && "Email Verified!"}
              {verificationStatus === "error" && "Verification Failed"}
            </CardTitle>
            <CardDescription className="text-white/70">{message}</CardDescription>
          </CardHeader>
          <CardContent>
            {verificationStatus === "success" && (
              <div className="text-center">
                <p className="text-white/80 mb-4">Redirecting to your dashboard in a few seconds...</p>
              </div>
            )}
            {verificationStatus === "error" && (
              <div className="space-y-4">
                <Button
                  onClick={handleBackToLogin}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Back to Login
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
