"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Settings, Users, Gamepad2, Trophy, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Games", href: "/dashboard/games", icon: Gamepad2 },
  { name: "Friends", href: "/dashboard/friends", icon: Users },
  { name: "Leaderboard", href: "/dashboard/leaderboard", icon: Trophy },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  return (
    <div className="fixed left-0 top-0 h-full w-16 bg-black/40 backdrop-blur-md border-r border-white/10 flex flex-col items-center py-4 z-50">
      {/* Logo */}
      <div className="p-3 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 mb-8">
        <Gamepad2 className="h-6 w-6 text-white" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col gap-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`p-3 rounded-lg transition-all duration-200 group relative ${
                isActive
                  ? "bg-gradient-to-br from-purple-500 to-blue-600 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/10"
              }`}
            >
              <item.icon className="h-5 w-5" />

              {/* Tooltip */}
              <div className="absolute left-full ml-2 px-2 py-1 bg-black/80 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none">
                {item.name}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Sign Out */}
      <Button
        onClick={handleSignOut}
        variant="ghost"
        size="icon"
        className="text-white/60 hover:text-white hover:bg-red-500/20 p-3"
      >
        <LogOut className="h-5 w-5" />
      </Button>
    </div>
  )
}
