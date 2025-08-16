import type React from "react"
import Sidebar from "@/components/sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="gradient-bg min-h-screen">
      <Sidebar />
      <main className="ml-16">{children}</main>
    </div>
  )
}
