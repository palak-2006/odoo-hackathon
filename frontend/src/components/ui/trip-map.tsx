import { useEffect, useState } from "react"
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer } from "react-leaflet"
import { Icon, LatLngExpression } from "leaflet"
import "leaflet/dist/leaflet.css"

const markerIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
})
const DEFAULT_CENTER: LatLngExpression = [20, 0]
const DEFAULT_ZOOM = 2

async function geocode(query: string): Promise<LatLngExpression | null> {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`)
    const data = await response.json()
    return data?.[0] ? [parseFloat(data[0].lat), parseFloat(data[0].lon)] : null
  } catch { return null }
}

interface TripMapProps { source: string; destination: string; isLive?: boolean; driverName?: string; vehicleName?: string; fullScreen?: boolean }

export default function TripMap({ source, destination, isLive = false, driverName, vehicleName, fullScreen = false }: TripMapProps) {
  const [srcPos, setSrcPos] = useState<LatLngExpression | null>(null)
  const [dstPos, setDstPos] = useState<LatLngExpression | null>(null)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0.38)
  const height = fullScreen ? "h-[calc(100vh-11rem)]" : "h-[300px]"

  useEffect(() => {
    setLoading(true)
    Promise.all([geocode(source), geocode(destination)]).then(([src, dst]) => { setSrcPos(src); setDstPos(dst); setLoading(false) })
  }, [source, destination])

  useEffect(() => {
    if (!isLive) return
    const timer = window.setInterval(() => setProgress(current => current >= 0.92 ? 0.18 : current + 0.02), 2500)
    return () => window.clearInterval(timer)
  }, [isLive])

  if (loading) return <div className={`flex items-center justify-center ${height} rounded-lg bg-muted text-sm text-muted-foreground`}>Loading map...</div>

  const positions = [srcPos, dstPos].filter(Boolean) as LatLngExpression[]
  const center = positions[0] || DEFAULT_CENTER
  const livePosition = srcPos && dstPos ? [
    (srcPos as [number, number])[0] + ((dstPos as [number, number])[0] - (srcPos as [number, number])[0]) * progress,
    (srcPos as [number, number])[1] + ((dstPos as [number, number])[1] - (srcPos as [number, number])[1]) * progress,
  ] as LatLngExpression : null

  return <MapContainer center={center} zoom={positions.length > 1 ? undefined : DEFAULT_ZOOM} bounds={positions.length > 1 ? positions as any : undefined} className={`${height} w-full rounded-lg z-0`}>
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {srcPos && <Marker position={srcPos} icon={markerIcon}><Popup>Source: {source}</Popup></Marker>}
    {dstPos && <Marker position={dstPos} icon={markerIcon}><Popup>Destination: {destination}</Popup></Marker>}
    {srcPos && dstPos && <Polyline positions={[srcPos, dstPos]} color="#3B82F6" dashArray="10 10" />}
    {isLive && livePosition && <>
      <CircleMarker center={livePosition} radius={19} pathOptions={{ color: "#2563eb", weight: 1, fillColor: "#2563eb", fillOpacity: 0.16 }} interactive={false} />
      <CircleMarker center={livePosition} radius={11} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}><Popup><strong>Live demo location</strong><br />{vehicleName || "Vehicle"}{driverName ? ` · ${driverName}` : ""}<br />Route progress: {Math.round(progress * 100)}%</Popup></CircleMarker>
    </>}
  </MapContainer>
}
