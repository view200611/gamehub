"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Users, Search, UserPlus, Clock, Check, X, MessageCircle, Send } from "lucide-react"

export default function Friends() {
  const [searchUsername, setSearchUsername] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [friends, setFriends] = useState<any[]>([])
  const [friendRequests, setFriendRequests] = useState<any[]>([])
  const [sentRequests, setSentRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [currentProfile, setCurrentProfile] = useState<any>(null)
  const [isMessagingOpen, setIsMessagingOpen] = useState(false)
  const [selectedFriend, setSelectedFriend] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")

  useEffect(() => {
    const getCurrentUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setCurrentUser(user)
      if (user) {
        const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

        setCurrentProfile(profile)
        if (profile) {
          loadFriends(profile.id)
          loadFriendRequests(profile.id)
          loadSentRequests(profile.id)
        }
      }
    }
    getCurrentUser()
  }, [])

  const searchUsers = async () => {
    if (!searchUsername.trim()) return

    setLoading(true)
    try {
      console.log("[v0] Searching for username:", searchUsername)

      const { data: users, error } = await supabase
        .from("profiles")
        .select("id, username")
        .ilike("username", `%${searchUsername}%`)
        .neq("id", currentProfile?.id)
        .limit(10)

      if (error) throw error

      console.log("[v0] Search results:", users)
      setSearchResults(users || [])
    } catch (error) {
      console.error("Error searching users:", error)
      setSearchResults([])
    }
    setLoading(false)
  }

  const loadFriends = async (userId: string) => {
    try {
      const { data: friendsData, error } = await supabase
        .from("friends")
        .select(`
          id,
          friend_id,
          profiles!friends_friend_id_fkey(id, username)
        `)
        .eq("user_id", userId)
        .eq("status", "accepted")

      if (error) throw error

      const friendsList =
        friendsData?.map((f) => ({
          id: f.id,
          user_id: f.friend_id,
          username: f.profiles?.username,
        })) || []

      setFriends(friendsList)
      console.log("[v0] Loaded friends:", friendsList)
    } catch (error) {
      console.error("Error loading friends:", error)
      setFriends([])
    }
  }

  const loadFriendRequests = async (userId: string) => {
    try {
      const { data: requestsData, error } = await supabase
        .from("friends")
        .select(`
          id,
          user_id,
          profiles!friends_user_id_fkey(id, username)
        `)
        .eq("friend_id", userId)
        .eq("status", "pending")

      if (error) throw error

      const requestsList =
        requestsData?.map((r) => ({
          id: r.id,
          user_id: r.user_id,
          username: r.profiles?.username,
        })) || []

      setFriendRequests(requestsList)
      console.log("[v0] Loaded friend requests:", requestsList)
    } catch (error) {
      console.error("Error loading friend requests:", error)
      setFriendRequests([])
    }
  }

  const loadSentRequests = async (userId: string) => {
    try {
      const { data: sentData, error } = await supabase
        .from("friends")
        .select(`
          id,
          friend_id,
          profiles!friends_friend_id_fkey(id, username)
        `)
        .eq("user_id", userId)
        .eq("status", "pending")

      if (error) throw error

      const sentList =
        sentData?.map((s) => ({
          id: s.id,
          friend_id: s.friend_id,
          username: s.profiles?.username,
        })) || []

      setSentRequests(sentList)
      console.log("[v0] Loaded sent requests:", sentList)
    } catch (error) {
      console.error("Error loading sent requests:", error)
      setSentRequests([])
    }
  }

  const sendFriendRequest = async (userId: string) => {
    try {
      if (!currentProfile) return

      const { error } = await supabase.from("friends").insert({
        user_id: currentProfile.id,
        friend_id: userId,
        status: "pending",
      })

      if (error) throw error

      console.log("[v0] Friend request sent to user:", userId)
      loadSentRequests(currentProfile.id)
    } catch (error) {
      console.error("Error sending friend request:", error)
    }
  }

  const acceptFriendRequest = async (requestId: string) => {
    try {
      if (!currentProfile) return

      // Update the request status to accepted
      const { error: updateError } = await supabase.from("friends").update({ status: "accepted" }).eq("id", requestId)

      if (updateError) throw updateError

      // Create reciprocal friendship
      const { data: requestData } = await supabase.from("friends").select("user_id").eq("id", requestId).single()

      if (requestData) {
        const { error: insertError } = await supabase.from("friends").insert({
          user_id: currentProfile.id,
          friend_id: requestData.user_id,
          status: "accepted",
        })

        if (insertError) throw insertError
      }

      console.log("[v0] Friend request accepted:", requestId)
      loadFriends(currentProfile.id)
      loadFriendRequests(currentProfile.id)
    } catch (error) {
      console.error("Error accepting friend request:", error)
    }
  }

  const rejectFriendRequest = async (requestId: string) => {
    try {
      const { error } = await supabase.from("friends").delete().eq("id", requestId)

      if (error) throw error

      console.log("[v0] Friend request rejected:", requestId)
      loadFriendRequests(currentProfile?.id)
    } catch (error) {
      console.error("Error rejecting friend request:", error)
    }
  }

  const openMessaging = (friend: any) => {
    setSelectedFriend(friend)
    setIsMessagingOpen(true)
    loadMessages(friend.user_id)
  }

  const loadMessages = async (friendId: string) => {
    try {
      if (!currentProfile) return

      const { data: messagesData, error } = await supabase
        .from("messages")
        .select(`
          id,
          content,
          created_at,
          sender_id,
          receiver_id,
          sender:profiles!messages_sender_id_fkey(username),
          receiver:profiles!messages_receiver_id_fkey(username)
        `)
        .or(
          `and(sender_id.eq.${currentProfile.id},receiver_id.eq.${friendId}),and(sender_id.eq.${friendId},receiver_id.eq.${currentProfile.id})`,
        )
        .order("created_at", { ascending: true })

      if (error) throw error

      const messagesList =
        messagesData?.map((m) => ({
          id: m.id,
          content: m.content,
          timestamp: m.created_at,
          sender: m.sender?.username,
          receiver: m.receiver?.username,
          sender_id: m.sender_id,
        })) || []

      setMessages(messagesList)
      console.log("[v0] Loaded messages:", messagesList)
    } catch (error) {
      console.error("Error loading messages:", error)
      setMessages([])
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedFriend || !currentProfile) return

    try {
      const { error } = await supabase.from("messages").insert({
        sender_id: currentProfile.id,
        receiver_id: selectedFriend.user_id,
        content: newMessage.trim(),
      })

      if (error) throw error

      console.log("[v0] Message sent to:", selectedFriend.username)
      setNewMessage("")
      loadMessages(selectedFriend.user_id)
    } catch (error) {
      console.error("Error sending message:", error)
    }
  }

  const formatMessageTime = (timestamp: string) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 font-sans">Friends</h1>

        <Tabs defaultValue="friends" className="space-y-6">
          <TabsList className="bg-white/10 border-white/20">
            <TabsTrigger value="friends" className="text-white data-[state=active]:bg-white/20">
              Friends
            </TabsTrigger>
            <TabsTrigger value="requests" className="text-white data-[state=active]:bg-white/20">
              Requests
              {friendRequests.length > 0 && (
                <Badge variant="secondary" className="ml-2 bg-blue-500 text-white">
                  {friendRequests.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="search" className="text-white data-[state=active]:bg-white/20">
              Find Friends
            </TabsTrigger>
          </TabsList>

          <TabsContent value="friends">
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-xl text-white font-sans flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Your Friends ({friends.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {friends.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60 font-sans">No friends yet. Start by searching for users!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {friends.map((friend) => (
                      <div
                        key={friend.id}
                        className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold">{friend.username?.[0]?.toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="text-white font-medium">{friend.username}</p>
                            <p className="text-white/60 text-sm">Online</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => openMessaging(friend)}
                          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Message
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requests">
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-xl text-white font-sans flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Friend Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {friendRequests.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="h-16 w-16 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60 font-sans">No pending friend requests</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {friendRequests.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white font-bold">{request.username?.[0]?.toUpperCase()}</span>
                          </div>
                          <div>
                            <p className="text-white font-medium">{request.username}</p>
                            <p className="text-white/60 text-sm">Wants to be friends</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => acceptFriendRequest(request.id)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => rejectFriendRequest(request.id)}
                            className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="search">
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-xl text-white font-sans flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Find Friends
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex gap-2">
                  <Input
                    placeholder="Search by username..."
                    value={searchUsername}
                    onChange={(e) => setSearchUsername(e.target.value)}
                    className="bg-white/5 border-white/20 text-white placeholder:text-white/40 font-sans"
                    onKeyPress={(e) => e.key === "Enter" && searchUsers()}
                  />
                  <Button
                    onClick={searchUsers}
                    disabled={loading || !searchUsername.trim()}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                  >
                    {loading ? "..." : <Search className="h-4 w-4" />}
                  </Button>
                </div>

                {searchResults.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-white font-medium">Search Results</h3>
                    {searchResults.map((user) => {
                      const requestSent = sentRequests.some((req) => req.friend_id === user.id)
                      const alreadyFriend = friends.some((friend) => friend.user_id === user.id)

                      return (
                        <div
                          key={user.id}
                          className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold">{user.username?.[0]?.toUpperCase()}</span>
                            </div>
                            <div>
                              <p className="text-white font-medium">{user.username}</p>
                              <p className="text-white/60 text-sm">GameHub User</p>
                            </div>
                          </div>
                          {alreadyFriend ? (
                            <Badge className="bg-green-600 text-white">Already Friends</Badge>
                          ) : requestSent ? (
                            <Badge className="bg-yellow-600 text-white">Request Sent</Badge>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => sendFriendRequest(user.id)}
                              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                            >
                              <UserPlus className="h-4 w-4 mr-2" />
                              Add Friend
                            </Button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                {searchResults.length === 0 && searchUsername && !loading && (
                  <div className="text-center py-8">
                    <p className="text-white/60 font-sans">No users found with that username</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={isMessagingOpen} onOpenChange={setIsMessagingOpen}>
          <DialogContent className="bg-gray-900/95 border-white/20 text-white max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Chat with {selectedFriend?.username}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <ScrollArea className="h-80 w-full rounded border border-white/20 p-4">
                {messages.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-white/40 mx-auto mb-2" />
                    <p className="text-white/60 text-sm">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender_id === currentProfile?.id ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs px-3 py-2 rounded-lg ${
                            message.sender_id === currentProfile?.id
                              ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
                              : "bg-white/10 text-white"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p className="text-xs opacity-70 mt-1">{formatMessageTime(message.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                />
                <Button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
