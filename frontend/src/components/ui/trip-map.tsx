import { useEffect, useState } from "react"
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet"
import { Icon, LatLngBoundsExpression, LatLngExpression } from "leaflet"
import "leaflet/dist/leaflet.css"
import { Badge } from "./badge"

const markerIcon = new Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
})

const DEFAULT_CENTER: LatLngExpression = [20, 0]
const DEFAULT_ZOOM = 2
type Coordinates = [number, number]

async function geocode(query: string): Promise<LatLngExpression | null> {
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`)
    const data = await response.json()
    return data?.[0] ? [parseFloat(data[0].lat), parseFloat(data[0].lon)] : null
  } catch {
    return null
  }
}

async function getRoadRoute(source: Coordinates, destination: Coordinates): Promise<LatLngExpression[] | null> {
  try {
    // OSRM uses longitude,latitude while Leaflet uses latitude,longitude.
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${source[1]},${source[0]};${destination[1]},${destination[0]}?overview=full&geometries=geojson`
    )
    const data = await response.json()
    const coordinates = data?.routes?.[0]?.geometry?.coordinates
    return Array.isArray(coordinates)
      ? coordinates.map(([longitude, latitude]: [number, number]) => [latitude, longitude] as Coordinates)
      : null
  } catch {
    return null
  }
}

function MapViewport({ points }: { points: LatLngExpression[] }) {
  const map = useMap()

  useEffect(() => {
    // Leaflet needs a resize after its parent dialog becomes visible.
    const timer = window.setTimeout(() => {
      map.invalidateSize()
      if (points.length > 1) {
        map.fitBounds(points as LatLngBoundsExpression, { padding: [32, 32], maxZoom: 14 })
      } else {
        map.setView(points[0] || DEFAULT_CENTER, points.length ? 12 : DEFAULT_ZOOM)
      }
    }, 100)
    return () => window.clearTimeout(timer)
  }, [map, points])

  return null
}

function analyzeRoute(source: string, destination: string) {
  const route = `${source} ${destination}`.toLowerCase()
  const issues: string[] = []
  const alternatives: string[] = []

  if (route.includes("expressway") || route.includes("highway") || route.includes("nh")) {
    issues.push("Traffic-prone road detected")
    alternatives.push("Prefer a bypass or service-road route")
  }
  if (route.includes("market") || route.includes("central") || route.includes("downtown")) {
    issues.push("Congested urban corridor")
    alternatives.push("Shift departure outside peak hours")
  }
  if (route.includes("ghat") || route.includes("bridge") || route.includes("hill")) {
    issues.push("Roadblock / terrain risk")
    alternatives.push("Use a flatter alternate corridor if available")
  }
  if (!issues.length) {
    issues.push("No major risk detected")
    alternatives.push("Current path looks fine for this trip")
  }

  return { issues, alternatives }
}

interface TripMapProps {
  source: string
  destination: string
  isLive?: boolean
  driverName?: string
  vehicleName?: string
  fullScreen?: boolean
}

export default function TripMap({ source, destination, isLive = false, driverName, vehicleName, fullScreen = false }: TripMapProps) {
  const [srcPos, setSrcPos] = useState<LatLngExpression | null>(null)
  const [dstPos, setDstPos] = useState<LatLngExpression | null>(null)
  const [roadRoute, setRoadRoute] = useState<LatLngExpression[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0.38)
  const height = fullScreen ? "h-[calc(100vh-11rem)]" : "h-[300px]"
  const route = analyzeRoute(source, destination)

  useEffect(() => {
    setLoading(true)
    setRoadRoute(null)
    Promise.all([geocode(source), geocode(destination)]).then(async ([src, dst]) => {
      setSrcPos(src)
      setDstPos(dst)
      setRoadRoute(src && dst ? await getRoadRoute(src as Coordinates, dst as Coordinates) : null)
      setLoading(false)
    })
  }, [source, destination])

  useEffect(() => {
    if (!isLive) return
    const timer = window.setInterval(() => setProgress(current => (current >= 0.92 ? 0.18 : current + 0.02)), 2500)
    return () => window.clearInterval(timer)
  }, [isLive])

  if (loading) return <div className={`flex items-center justify-center ${height} rounded-lg bg-muted text-sm text-muted-foreground`}>Loading map...</div>

  const positions = [srcPos, dstPos].filter(Boolean) as LatLngExpression[]
  const center = positions[0] || DEFAULT_CENTER
  const livePosition = srcPos && dstPos
    ? [
        (srcPos as [number, number])[0] + ((dstPos as [number, number])[0] - (srcPos as [number, number])[0]) * progress,
        (srcPos as [number, number])[1] + ((dstPos as [number, number])[1] - (srcPos as [number, number])[1]) * progress,
      ] as LatLngExpression
    : null

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {route.issues.map(issue => <Badge key={issue} variant="warning">{issue}</Badge>)}
        {route.alternatives.map(item => <Badge key={item} variant="info">{item}</Badge>)}
      </div>
      <MapContainer center={center} zoom={positions.length ? 12 : DEFAULT_ZOOM} className={`${height} w-full rounded-lg z-0`}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapViewport points={roadRoute || positions} />
        {srcPos && <Marker position={srcPos} icon={markerIcon}><Popup>Source: {source}</Popup></Marker>}
        {dstPos && <Marker position={dstPos} icon={markerIcon}><Popup>Destination: {destination}</Popup></Marker>}
        {srcPos && dstPos && <Polyline positions={roadRoute || [srcPos, dstPos]} color="#3B82F6" weight={5} opacity={0.8} dashArray={roadRoute ? undefined : "10 10"} />}
        {isLive && livePosition && (
          <>
            <CircleMarker center={livePosition} radius={19} pathOptions={{ color: "#2563eb", weight: 1, fillColor: "#2563eb", fillOpacity: 0.16 }} interactive={false} />
            <CircleMarker center={livePosition} radius={11} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }}>
              <Popup>
                <strong>Live demo location</strong>
                <br />
                {vehicleName || "Vehicle"}{driverName ? ` · ${driverName}` : ""}
                <br />
                Route progress: {Math.round(progress * 100)}%
              </Popup>
            </CircleMarker>
          </>
        )}
      </MapContainer>
    </div>
  )
}
