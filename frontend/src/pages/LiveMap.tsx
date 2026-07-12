import { useMutation } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"
import api from "../lib/api"
import { Button } from "../components/ui/button"
import TripMap from "../components/ui/trip-map"
import { ShieldAlert } from "lucide-react"

export default function LiveMap() {
  const [params] = useSearchParams()
  const source = params.get("source") || "Pune, Maharashtra"
  const destination = params.get("destination") || "Mumbai, Maharashtra"
  const isLive = params.get("live") === "true"
  const driverName = params.get("driver") || undefined
  const vehicleName = params.get("vehicle") || undefined

  const sosMutation = useMutation({
    mutationFn: (payload: any) => api.post("/intelligence/sos", payload),
  })

  return (
    <main className="min-h-screen bg-background p-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Trip map</h1>
            <p className="text-sm text-muted-foreground">{source} → {destination}</p>
          </div>
          <Button
            variant="destructive"
            className="gap-2"
            onClick={() => {
              if (!navigator.geolocation) return
              navigator.geolocation.getCurrentPosition(async position => {
                await sosMutation.mutateAsync({
                  driverName,
                  message: "Emergency SOS triggered from live map",
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                  locationLabel: "Browser live location",
                })
              })
            }}
          >
            <ShieldAlert className="h-4 w-4" /> Send SOS
          </Button>
        </div>
        {isLive && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700">Live demo tracking is active.</div>}
        <TripMap source={source} destination={destination} isLive={isLive} driverName={driverName} vehicleName={vehicleName} fullScreen />
      </div>
    </main>
  )
}
