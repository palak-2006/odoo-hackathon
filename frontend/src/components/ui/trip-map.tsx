import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet"
import { Icon, LatLngExpression } from "leaflet"
import "leaflet/dist/leaflet.css"

const markerIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const DEFAULT_CENTER: LatLngExpression = [20, 0]
const DEFAULT_ZOOM = 2

async function geocode(query: string): Promise<LatLngExpression | null> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`)
    const data = await res.json()
    if (data?.[0]) return [parseFloat(data[0].lat), parseFloat(data[0].lon)]
  } catch {}
  return null
}

export default function TripMap({ source, destination, isLive = false, driverName, vehicleName }: { source: string; destination: string; isLive?: boolean; driverName?: string; vehicleName?: string }) {
  const [srcPos, setSrcPos] = useState<LatLngExpression | null>(null)
  const [dstPos, setDstPos] = useState<LatLngExpression | null>(null)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0.38)

  useEffect(() => {
    Promise.all([geocode(source), geocode(destination)]).then(([src, dst]) => {
      setSrcPos(src)
      setDstPos(dst)
      setLoading(false)
    })
  }, [source, destination])

  useEffect(() => {
    if (!isLive) return
    const timer = window.setInterval(() => setProgress(current => current >= 0.92 ? 0.18 : current + 0.02), 2500)
    return () => window.clearInterval(timer)
  }, [isLive])

  if (loading) return <div className="flex items-center justify-center h-[300px] bg-muted rounded-lg text-sm text-muted-foreground">Loading map...</div>

  const positions = [srcPos, dstPos].filter(Boolean) as LatLngExpression[]
  const center = positions.length > 0 ? positions[0] : DEFAULT_CENTER
  const bounds = positions.length > 1 ? positions : undefined
  const livePosition = srcPos && dstPos ? [
    (srcPos as [number, number])[0] + ((dstPos as [number, number])[0] - (srcPos as [number, number])[0]) * progress,
    (srcPos as [number, number])[1] + ((dstPos as [number, number])[1] - (srcPos as [number, number])[1]) * progress,
  ] as LatLngExpression : null

  return (
    <MapContainer center={center} zoom={bounds ? undefined : DEFAULT_ZOOM} bounds={bounds as any} className="h-[300px] w-full rounded-lg z-0">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {srcPos && <Marker position={srcPos} icon={markerIcon}><Popup>Source: {source}</Popup></Marker>}
      {dstPos && <Marker position={dstPos} icon={markerIcon}><Popup>Destination: {destination}</Popup></Marker>}
      {srcPos && dstPos && <Polyline positions={[srcPos, dstPos]} color="#3B82F6" dashArray="10 10" />}
      {isLive && livePosition && <Marker position={livePosition} icon={markerIcon}><Popup><strong>Live demo location</strong><br />{vehicleName || "Vehicle"}{driverName ? ` · ${driverName}` : ""}<br />Route progress: {Math.round(progress * 100)}%</Popup></Marker>}
    </MapContainer>
  )
}
