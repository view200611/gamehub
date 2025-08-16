import { createClient } from "@/lib/supabase"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json()

    const supabase = createClient()

    // Mock response for testing since we can't access auth.users directly
    const mockUsers = [
      {
        id: "admin-123",
        email: "admin@gamehub.com",
        user_metadata: { username: "admin" },
      },
      {
        id: "guest-456",
        email: "guest@gamehub.com",
        user_metadata: { username: "guest" },
      },
    ]

    const filteredUsers = mockUsers.filter((user) =>
      user.user_metadata.username.toLowerCase().includes(username.toLowerCase()),
    )

    return NextResponse.json(filteredUsers)
  } catch (error) {
    console.error("Error searching users:", error)
    return NextResponse.json({ error: "Failed to search users" }, { status: 500 })
  }
}
