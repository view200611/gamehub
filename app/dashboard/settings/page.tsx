"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { User, Mail, Lock } from "lucide-react"

export default function Settings() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showSuccessNotification, setShowSuccessNotification] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
      } else {
        router.push("/")
      }
      setLoading(false)
    }

    getUser()
  }, [router])

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      alert("Passwords don't match!")
      return
    }
    if (newPassword.length < 6) {
      alert("Password must be at least 6 characters!")
      return
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (error) throw error

      setShowSuccessNotification(true)
      setTimeout(() => setShowSuccessNotification(false), 5000)

      await supabase.functions.invoke("send-password-change-email", {
        body: { email: user?.email },
      })

      setIsChangingPassword(false)
      setNewPassword("")
      setConfirmPassword("")
    } catch (error: any) {
      alert("Error updating password: " + error.message)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-white text-xl font-sans">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 font-sans">Account Settings</h1>

        {showSuccessNotification && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-lg">
            <p className="text-green-400 font-sans">
              ✓ Password changed successfully! Check your email for confirmation.
            </p>
          </div>
        )}

        <Card className="glass-card border-white/20">
          <CardHeader>
            <CardTitle className="text-xl text-white font-sans flex items-center gap-2">
              <User className="h-5 w-5" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Username */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-white/80 font-sans flex items-center gap-2">
                <User className="h-4 w-4" />
                Username
              </Label>
              <Input
                id="username"
                value={user?.user_metadata?.username || user?.email?.split("@")[0] || "User"}
                disabled
                className="bg-white/5 border-white/20 text-white font-sans disabled:opacity-60"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/80 font-sans flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                id="email"
                value={user?.email || ""}
                disabled
                className="bg-white/5 border-white/20 text-white font-sans disabled:opacity-60"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label className="text-white/80 font-sans flex items-center gap-2">
                <Lock className="h-4 w-4" />
                Password
              </Label>
              {!isChangingPassword ? (
                <div className="flex gap-2">
                  <Input
                    type="password"
                    value="••••••••••••"
                    disabled
                    className="bg-white/5 border-white/20 text-white font-sans disabled:opacity-60"
                  />
                  <Button
                    onClick={() => setIsChangingPassword(true)}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                  >
                    Change
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Input
                    type="password"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-white/40 font-sans"
                  />
                  <Input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-white/40 font-sans"
                  />
                  <div className="flex gap-2">
                    <Button onClick={handlePasswordChange} className="bg-green-600 hover:bg-green-700 text-white">
                      Save
                    </Button>
                    <Button
                      onClick={() => {
                        setIsChangingPassword(false)
                        setNewPassword("")
                        setConfirmPassword("")
                      }}
                      variant="outline"
                      className="border-white/20 text-white hover:bg-white/10"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10">
              <p className="text-white/60 text-sm font-sans">
                Username and email are managed through your authentication provider and cannot be edited here.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
