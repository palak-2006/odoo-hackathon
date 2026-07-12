import { useMutation } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"
import { useState } from "react"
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
  const tripId = params.get("tripId") || undefined
  const [sosStatus, setSosStatus] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const sosMutation = useMutation({
    mutationFn: (payload: any) => api.post("/intelligence/sos", payload),
  })

  const sendSOS = async () => {
    setSosStatus(null)

    const position = await new Promise<GeolocationPosition | null>(resolve => {
      if (!navigator.geolocation) return resolve(null)
      navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 30_000,
      })
    })

    try {
      await sosMutation.mutateAsync({
        driverName,
        tripId,
        message: "Emergency SOS triggered from live map",
        latitude: position?.coords.latitude,
        longitude: position?.coords.longitude,
        locationLabel: position
          ? "Browser live location"
          : `Location unavailable — trip route: ${source} to ${destination}`,
      })
      setSosStatus({
        type: "success",
        message: position ? "SOS sent with your current location." : "SOS sent. Browser location was unavailable, so the trip route was included.",
      })
    } catch {
      setSosStatus({ type: "error", message: "Could not send SOS. Please try again." })
    }
  }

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
            onClick={sendSOS}
            disabled={sosMutation.isPending}
          >
            <ShieldAlert className="h-4 w-4" /> {sosMutation.isPending ? "Sending SOS..." : "Send SOS"}
          </Button>
        </div>
        {sosStatus && (
          <div
            role="status"
            className={`rounded-lg border px-3 py-2 text-sm ${sosStatus.type === "success" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700" : "border-destructive/30 bg-destructive/10 text-destructive"}`}
          >
            {sosStatus.message}
          </div>
        )}
        {isLive && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700">Live demo tracking is active.</div>}
        <TripMap source={source} destination={destination} isLive={isLive} driverName={driverName} vehicleName={vehicleName} fullScreen />
      </div>
    </main>
  )
}
