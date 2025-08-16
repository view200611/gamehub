"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Gamepad2, LogOut, User, Trophy } from "lucide-react"

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [onlinePlayers, setOnlinePlayers] = useState(3)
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

    const interval = setInterval(() => {
      setOnlinePlayers(Math.floor(Math.random() * 8) + 2)
    }, 30000)

    return () => clearInterval(interval)
  }, [router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  if (loading) {
    return (
      <div className="gradient-bg flex items-center justify-center min-h-screen">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="gradient-bg min-h-screen p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center mb-4">
          <div className="glass-card border-white/20 px-4 py-2 rounded-full">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-white font-sans text-sm">{onlinePlayers} players online</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white font-sans">Dashboard</h1>
          <Button
            onClick={handleSignOut}
            variant="outline"
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <Card className="glass-card border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-white font-sans flex items-center gap-2">
              <User className="h-6 w-6" />
              Welcome back!
            </CardTitle>
            <CardDescription className="text-white/70 font-sans">
              {user?.email && `Signed in as ${user.email}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-white/80 font-sans">
              Your GameHub dashboard is ready! Use the sidebar to navigate between games, friends, leaderboard, and
              settings.
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-white/20">
          <CardHeader>
            <CardTitle className="text-xl text-white font-sans">Quick Stats</CardTitle>
            <CardDescription className="text-white/70 font-sans">Your gaming overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 rounded-lg bg-white/5">
                <Gamepad2 className="h-8 w-8 text-purple-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white font-sans">0</p>
                <p className="text-white/60 text-sm font-sans">Games Played</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-white/5">
                <User className="h-8 w-8 text-blue-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white font-sans">0</p>
                <p className="text-white/60 text-sm font-sans">Friends</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-white/5">
                <Trophy className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white font-sans">0</p>
                <p className="text-white/60 text-sm font-sans">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
