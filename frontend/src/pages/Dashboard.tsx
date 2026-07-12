import { useQuery } from "@tanstack/react-query"
import api from "../lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Button } from "../components/ui/button"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select"
import { Skeleton } from "../components/ui/skeleton"
import {
  Truck, CheckCircle2, Wrench, MapPin, Clock, Users, Gauge, ArrowUpRight, ChevronLeft, ChevronRight,
  ShieldAlert,
} from "lucide-react"
import { useState } from "react"
import { DashboardKPI, Trip, NotificationItem, Vehicle } from "../types"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "../store/authStore"
import { usePermissions } from "../lib/permissions"
import { useMutation } from "@tanstack/react-query"

const statusVariant = (status: string) => {
  const map: Record<string, "success" | "info" | "warning" | "default" | "secondary" | "destructive" | "slate"> = {
    "ON_TRIP": "info",
    "COMPLETED": "success",
    "DISPATCHED": "info",
    "DRAFT": "slate",
    "DELAYED": "warning",
    "CANCELLED": "destructive",
    "AVAILABLE": "success",
    "IN_SHOP": "warning",
    "RETIRED": "destructive",
  }
  return map[status] || "default"
}

const kpiConfig = [
  { key: "activeVehicles", label: "Active Vehicles", icon: Truck, color: "text-blue-600", border: "border-l-blue-500" },
  { key: "availableVehicles", label: "Available Vehicles", icon: CheckCircle2, color: "text-emerald-600", border: "border-l-emerald-500" },
  { key: "inShopVehicles", label: "In Maintenance", icon: Wrench, color: "text-amber-600", border: "border-l-amber-500" },
  { key: "activeTrips", label: "Active Trips", icon: MapPin, color: "text-blue-600", border: "border-l-blue-500" },
  { key: "pendingTrips", label: "Pending Trips", icon: Clock, color: "text-orange-600", border: "border-l-orange-500" },
  { key: "driversOnDuty", label: "Drivers on Duty", icon: Users, color: "text-purple-600", border: "border-l-purple-500" },
  { key: "fleetUtilization", label: "Fleet Utilization", icon: Gauge, color: "text-indigo-600", border: "border-l-indigo-500", suffix: "%" },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const perm = usePermissions(user?.role)

  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [regionFilter, setRegionFilter] = useState("all")
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 5

  const { data: kpi, isLoading: kpiLoading } = useQuery<DashboardKPI>({
    queryKey: ["kpi"], queryFn: () => api.get("/reports/kpi").then(r => r.data),
  })

  const { data: trips = [], isLoading: tripsLoading } = useQuery<Trip[]>({
    queryKey: ["dashboard-trips"], queryFn: () => api.get("/reports/dashboard-trips").then(r => r.data),
  })
  const { data: vehicleHealth = [] } = useQuery<(Vehicle & { healthScore?: number; healthLabel?: string })[]>({
    queryKey: ["vehicle-health"], queryFn: () => api.get("/intelligence/vehicle-health").then(r => r.data),
  })
  const { data: alerts = [] } = useQuery<NotificationItem[]>({
    queryKey: ["notifications"], queryFn: () => api.get("/intelligence/notifications?limit=4").then(r => r.data),
  })
  const sosMutation = useMutation({
    mutationFn: (payload: any) => api.post("/intelligence/sos", payload),
  })

  const totalPages = Math.ceil(trips.length / PAGE_SIZE)
  const pagedTrips = trips.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const avgHealth = vehicleHealth.length ? Math.round(vehicleHealth.reduce((sum, vehicle) => sum + (vehicle.healthScore || 0), 0) / vehicleHealth.length) : 0

  const handleTypeChange = (value: string) => { setTypeFilter(value); setPage(0) }
  const handleStatusChange = (value: string) => { setStatusFilter(value); setPage(0) }
  const handleRegionChange = (value: string) => { setRegionFilter(value); setPage(0) }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Real-time fleet operations overview</p>
        </div>
        {perm.canCreate("trips") && (
          <Button className="gap-2">
            <MapPin className="h-4 w-4" /> New Trip
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-muted-foreground" />
            <Select value={typeFilter} onValueChange={handleTypeChange}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Vehicle Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Truck">Truck</SelectItem>
                <SelectItem value="Van">Van</SelectItem>
                <SelectItem value="Bus">Bus</SelectItem>
                <SelectItem value="Mini Truck">Mini Truck</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {perm.canView("fleet") && (
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="AVAILABLE">Available</SelectItem>
                  <SelectItem value="ON_TRIP">On Trip</SelectItem>
                  <SelectItem value="IN_SHOP">Maintenance</SelectItem>
                  <SelectItem value="RETIRED">Retired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <Select value={regionFilter} onValueChange={handleRegionChange}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="Region" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                <SelectItem value="north">North</SelectItem>
                <SelectItem value="south">South</SelectItem>
                <SelectItem value="east">East</SelectItem>
                <SelectItem value="west">West</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {kpiConfig.map(({ key, label, icon: Icon, color, border, suffix }) => (
          <Card key={key} className={`border-l-4 ${border} hover:shadow-md transition-all duration-200`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground font-medium">{label}</p>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              {kpiLoading ? (
                <Skeleton className="h-7 w-16" />
              ) : (
                <p className={`text-2xl font-bold ${color}`}>
                  {key === "fleetUtilization" ? kpi?.fleetUtilization : (kpi as any)?.[key] ?? 0}{suffix || ""}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Fleet Intelligence</CardTitle>
            <ShieldAlert className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border bg-muted/30 p-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Average health score</p>
              <p className="mt-1 text-3xl font-semibold">{avgHealth}/100</p>
              <p className="text-sm text-muted-foreground">{avgHealth >= 80 ? "Healthy fleet" : avgHealth >= 60 ? "Needs attention" : "Schedule maintenance soon"}</p>
            </div>
            <Button
              className="w-full gap-2"
              variant="destructive"
              onClick={async () => {
                if (!navigator.geolocation) return
                navigator.geolocation.getCurrentPosition(async position => {
                  await sosMutation.mutateAsync({
                    message: "Emergency SOS triggered from dashboard",
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    locationLabel: "Current browser location",
                  })
                })
              }}
            >
              <ShieldAlert className="h-4 w-4" /> Send Emergency SOS
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent alerts.</p>
            ) : alerts.map(alert => (
              <div key={alert.id} className="rounded-xl border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
                  </div>
                  <Badge variant={alert.severity === "critical" ? "destructive" : alert.severity === "warning" ? "warning" : "info"} className="shrink-0">
                    {alert.category.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Trips + Vehicle Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Trips Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Recent Trips</CardTitle>
            <Button variant="ghost" size="sm" className="gap-1 text-xs">
              View All <ArrowUpRight className="h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trip ID</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Driver</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>ETA</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tripsLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <TableCell key={j}><Skeleton className="h-4 w-20" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : trips.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No trips yet. Create your first trip to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  pagedTrips.map((trip) => (
                    <TableRow key={trip.id} onClick={() => navigate("/trips")} className="cursor-pointer hover:bg-muted/50">
                      <TableCell className="font-mono text-xs font-medium">#{String(trip.id).slice(-6)}</TableCell>
                      <TableCell>{(trip.vehicle as any)?.name || "—"}</TableCell>
                      <TableCell>{(trip.driver as any)?.name || "—"}</TableCell>
                      <TableCell className="max-w-[160px] truncate">{trip.source} → {trip.destination}</TableCell>
                      <TableCell><Badge variant={statusVariant(trip.status)}>{trip.status.replace("_", " ")}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">—</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            {!tripsLoading && trips.length > 0 && (
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <p className="text-sm text-muted-foreground">
                  Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, trips.length)} of {trips.length} trips
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
                    <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                  </Button>
                  <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
                    Next <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vehicle Status Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Fleet Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <StatusBar label="Available" count={kpi?.availableVehicles || 0} total={kpi?.totalVehicles || 1} color="bg-emerald-500" bg="bg-emerald-100 dark:bg-emerald-950" />
            <StatusBar label="On Trip" count={kpi?.activeVehicles || 0} total={kpi?.totalVehicles || 1} color="bg-blue-500" bg="bg-blue-100 dark:bg-blue-950" />
            <StatusBar label="In Shop" count={kpi?.inShopVehicles || 0} total={kpi?.totalVehicles || 1} color="bg-amber-500" bg="bg-amber-100 dark:bg-amber-950" />
            <StatusBar label="Retired" count={Math.max(0, (kpi?.totalVehicles || 0) - (kpi?.availableVehicles || 0) - (kpi?.activeVehicles || 0) - (kpi?.inShopVehicles || 0))} total={kpi?.totalVehicles || 1} color="bg-gray-400" bg="bg-gray-100 dark:bg-gray-800" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatusBar({ label, count, total, color, bg }: { label: string; count: number; total: number; color: string; bg: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-sm text-muted-foreground">{count} ({pct}%)</span>
      </div>
      <div className={`h-2 rounded-full ${bg}`}>
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
