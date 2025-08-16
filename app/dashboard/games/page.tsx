import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Gamepad2 } from "lucide-react"

export default function Games() {
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 font-sans">Games</h1>

        <Card className="glass-card border-white/20">
          <CardHeader>
            <CardTitle className="text-xl text-white font-sans">Game Collection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <Gamepad2 className="h-16 w-16 text-white/40 mx-auto mb-4" />
              <p className="text-white/60 font-sans">Games collection coming soon!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
