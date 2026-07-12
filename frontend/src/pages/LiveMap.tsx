import { useSearchParams } from "react-router-dom"
import TripMap from "../components/ui/trip-map"

export default function LiveMap() {
  const [params] = useSearchParams()
  const source = params.get("source") || "Pune, Maharashtra"
  const destination = params.get("destination") || "Mumbai, Maharashtra"
  const isLive = params.get("live") === "true"
  return <main className="min-h-screen bg-background p-5 md:p-8"><div className="mx-auto max-w-7xl space-y-4">
    <div><h1 className="text-2xl font-semibold tracking-tight">Trip map</h1><p className="text-sm text-muted-foreground">{source} → {destination}</p></div>
    {isLive && <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700">Live demo tracking is active.</div>}
    <TripMap source={source} destination={destination} isLive={isLive} driverName={params.get("driver") || undefined} vehicleName={params.get("vehicle") || undefined} fullScreen />
  </div></main>
}
