import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "../lib/api"
import { Trip, Vehicle, Driver } from "../types"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../components/ui/table"
import { Skeleton } from "../components/ui/skeleton"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "../components/ui/dialog"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select"
import { Plus, MapPin, Play, CheckCircle2, XCircle, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Map as MapIcon, Maximize2, Search } from "lucide-react"
import TripMap from "../components/ui/trip-map"
import { useAuthStore } from "../store/authStore"
import { usePermissions } from "../lib/permissions"
import { DataView, DataViewToggle } from "../components/ui/data-view-toggle"
import { BestMatchResult } from "../types"

const statusVariant = (s: string) => {
  const map: Record<string, "slate" | "info" | "success" | "destructive"> = {
    DRAFT: "slate", DISPATCHED: "info", COMPLETED: "success", CANCELLED: "destructive",
  }
  return map[s] || "default"
}

const steps = ["Draft", "Dispatched", "Completed"]

const StepIndicator = ({ current }: { current: string }) => {
  const idx = steps.indexOf(current.charAt(0).toUpperCase() + current.slice(1).toLowerCase())
  return (
    <div className="flex items-center gap-1 mb-4">
      {steps.map((step, i) => (
        <div key={step} className="flex items-center">
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${i <= idx ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${i <= idx ? "bg-white" : "bg-muted-foreground"}`} />
            {step}
          </div>
          {i < steps.length - 1 && <div className={`w-6 h-0.5 ${i < idx ? "bg-primary" : "bg-muted"}`} />}
        </div>
      ))}
    </div>
  )
}

export default function Trips() {
  const user = useAuthStore(s => s.user)
  const perm = usePermissions(user?.role)
  const [showCreate, setShowCreate] = useState(false)
  const [showComplete, setShowComplete] = useState<Trip | null>(null)
  const [showMap, setShowMap] = useState<Trip | null>(null)
  const [view, setView] = useState<DataView>("table")
  const [form, setForm] = useState({ vehicleId: "", driverId: "", source: "", destination: "", cargoWeight: "", plannedDistance: "" })
  const [completeForm, setCompleteForm] = useState({ actualDistance: "", fuelConsumed: "", odometerEnd: "" })
  const [createError, setCreateError] = useState("")
  const [bestMatch, setBestMatch] = useState<BestMatchResult | null>(null)
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState("")
  const perPage = 10
  const qc = useQueryClient()

  const { data: trips = [], isLoading } = useQuery<Trip[]>({ queryKey: ["trips"], queryFn: () => api.get("/trips").then(r => r.data) })
  const { data: vehicles = [] } = useQuery<Vehicle[]>({ queryKey: ["vehicles"], queryFn: () => api.get("/vehicles").then(r => r.data) })
  const { data: drivers = [] } = useQuery<Driver[]>({ queryKey: ["drivers"], queryFn: () => api.get("/drivers").then(r => r.data) })

  const availVehicles = vehicles.filter(v => v.status === "AVAILABLE")
  const availDrivers = drivers.filter(d => d.status === "AVAILABLE")

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post("/trips", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["trips"] }); qc.invalidateQueries({ queryKey: ["vehicles"] }); qc.invalidateQueries({ queryKey: ["drivers"] }); setShowCreate(false); setForm({ vehicleId: "", driverId: "", source: "", destination: "", cargoWeight: "", plannedDistance: "" }); setCreateError("") },
    onError: (err: any) => setCreateError(err.response?.data?.error || "Failed to create trip"),
  })
  const dispatchMutation = useMutation({
    mutationFn: (id: string) => api.put(`/trips/${id}/dispatch`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["trips"] }); qc.invalidateQueries({ queryKey: ["vehicles"] }); qc.invalidateQueries({ queryKey: ["drivers"] }) },
  })
  const completeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.put(`/trips/${id}/complete`, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["trips"] }); qc.invalidateQueries({ queryKey: ["vehicles"] }); qc.invalidateQueries({ queryKey: ["drivers"] }); setShowComplete(null) },
  })
  const cancelMutation = useMutation({
    mutationFn: (id: string) => api.put(`/trips/${id}/cancel`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["trips"] }); qc.invalidateQueries({ queryKey: ["vehicles"] }); qc.invalidateQueries({ queryKey: ["drivers"] }) },
  })
  const bestMatchMutation = useMutation({
    mutationFn: () => api.post("/intelligence/best-match", { cargoWeight: form.cargoWeight, pickupLocation: form.source }).then(r => r.data),
    onSuccess: (data: BestMatchResult) => setBestMatch(data),
  })

  const filteredTrips = trips.filter(trip => {
    const query = search.toLowerCase()
    return (
      String(trip.id).toLowerCase().includes(query) ||
      String(trip.source).toLowerCase().includes(query) ||
      String(trip.destination).toLowerCase().includes(query) ||
      String((trip.vehicle as any)?.name || "").toLowerCase().includes(query) ||
      String((trip.driver as any)?.name || "").toLowerCase().includes(query)
    )
  })

  const paginated = filteredTrips.slice(page * perPage, (page + 1) * perPage)
  const totalPages = Math.ceil(filteredTrips.length / perPage)

  return (
    <div className="space-y-6">
      <Card className="controls-card p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search trips by route, vehicle, driver..." value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} className="pl-9" />
          </div>
          <div className="flex items-center gap-2">
            <DataViewToggle value={view} onChange={setView} />
            {perm.canCreate("trips") && (
              <Button onClick={() => { setCreateError(""); setShowCreate(true) }} className="gap-2"><Plus className="h-4 w-4" /> New Trip</Button>
            )}
          </div>
        </div>
      </Card>

      <StepIndicator current={trips.length > 0 ? trips[0].status : "Draft"} />

      <Card className={view === "cards" ? "data-card-view trips-page-view" : ""}><CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Trip ID</TableHead><TableHead>Route</TableHead><TableHead>Vehicle</TableHead><TableHead>Driver</TableHead><TableHead>Cargo</TableHead><TableHead>Distance</TableHead><TableHead>CO₂</TableHead><TableHead>Status</TableHead><TableHead className="w-32">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>{Array.from({ length: 9 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-16" /></TableCell>)}</TableRow>
            )) : paginated.length === 0 ? (
              <TableRow><TableCell colSpan={9} className="text-center py-8 text-muted-foreground">No trips found.</TableCell></TableRow>
            ) : paginated.map(trip => (
              <TableRow key={trip.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setShowMap(trip)}>
                <TableCell className="font-mono text-xs font-medium">#{String(trip.id).slice(-6)}</TableCell>
                <TableCell className="max-w-[140px] truncate">{trip.source} <ArrowRight className="h-3 w-3 inline text-muted-foreground" /> {trip.destination}</TableCell>
                <TableCell>{(trip.vehicle as any)?.name || "—"}</TableCell>
                <TableCell>{(trip.driver as any)?.name || "—"}</TableCell>
                <TableCell>{trip.cargoWeight} kg</TableCell>
                <TableCell>{trip.plannedDistance} km</TableCell>
                <TableCell>{trip.co2Emitted ? `${trip.co2Emitted} kg` : "—"}</TableCell>
                <TableCell><Badge variant={statusVariant(trip.status)}>{trip.status.replace("_", " ")}</Badge></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {trip.status === "DRAFT" && perm.canEdit("trips") && <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => dispatchMutation.mutate(String(trip.id))}><Play className="h-3 w-3" /> Dispatch</Button>}
                    {trip.status === "DISPATCHED" && perm.canEdit("trips") && <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => setShowComplete(trip)}><CheckCircle2 className="h-3 w-3" /> Complete</Button>}
                    {(trip.status === "DRAFT" || trip.status === "DISPATCHED") && perm.canEdit("trips") && <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive" onClick={() => cancelMutation.mutate(String(trip.id))}><XCircle className="h-3 w-3" /></Button>}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)} className="gap-1"><ChevronLeft className="h-4 w-4" /> Prev</Button>
          <span className="text-sm text-muted-foreground">{page + 1} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} className="gap-1">Next <ChevronRight className="h-4 w-4" /></Button>
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={v => { setShowCreate(v); if (!v) setCreateError("") }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Trip</DialogTitle><DialogDescription>Select vehicle, driver, and route details.</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createMutation.mutate(form) }} className="space-y-4">
            {createError && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-sm text-destructive">
                {createError}
              </div>
            )}
            <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
              <div>
                <p className="text-sm font-medium">Need a quick dispatch suggestion?</p>
                <p className="text-xs text-muted-foreground">The weighted matcher uses availability, capacity fit, health, safety, and license validity.</p>
              </div>
              <Button type="button" variant="outline" className="gap-2" onClick={() => bestMatchMutation.mutate()} disabled={bestMatchMutation.isPending}>
                Recommend Best Match
              </Button>
            </div>
            {bestMatch?.suggested && (
              <div className="rounded-xl border bg-background p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold">Suggested pair</p>
                    <p className="text-xs text-muted-foreground">
                      {bestMatch.suggested.vehicle.name} with {bestMatch.suggested.driver.name}
                    </p>
                  </div>
                  <Badge variant="success">{bestMatch.suggested.score}% match</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-lg bg-muted p-2">Health {bestMatch.suggested.healthScore}</div>
                  <div className="rounded-lg bg-muted p-2">Capacity {bestMatch.suggested.capacityFit}%</div>
                  <div className="rounded-lg bg-muted p-2">License {bestMatch.suggested.licenseValidity}%</div>
                </div>
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setForm(prev => ({
                    ...prev,
                    vehicleId: String(bestMatch.suggested?.vehicleId || ""),
                    driverId: String(bestMatch.suggested?.driverId || ""),
                  }))}
                >
                  Apply suggestion
                </Button>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">Vehicle *</label>
                <Select value={form.vehicleId} onValueChange={v => setForm({...form, vehicleId: v})}>
                  <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>{availVehicles.map(v => <SelectItem key={v.id} value={String(v.id)}>{v.name} ({v.registrationNo})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Driver *</label>
                <Select value={form.driverId} onValueChange={v => setForm({...form, driverId: v})}>
                  <SelectTrigger><SelectValue placeholder="Select driver" /></SelectTrigger>
                  <SelectContent>{availDrivers.map(d => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Source *</label><Input value={form.source} onChange={e => setForm({...form, source: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Destination *</label><Input value={form.destination} onChange={e => setForm({...form, destination: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Cargo Weight (kg) *</label><Input type="number" value={form.cargoWeight} onChange={e => setForm({...form, cargoWeight: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Distance (km) *</label><Input type="number" value={form.plannedDistance} onChange={e => setForm({...form, plannedDistance: e.target.value})} required /></div>
            </div>
            <DialogFooter><Button variant="outline" type="button" onClick={() => setShowCreate(false)}>Cancel</Button><Button type="submit">Create Draft</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showComplete} onOpenChange={() => setShowComplete(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Complete Trip</DialogTitle><DialogDescription>Enter final odometer reading and fuel consumed.</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); if (showComplete) completeMutation.mutate({ id: String(showComplete.id), data: completeForm }) }} className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium">Actual Distance (km) *</label><Input type="number" value={completeForm.actualDistance} onChange={e => setCompleteForm({...completeForm, actualDistance: e.target.value})} required /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Fuel Consumed (L) *</label><Input type="number" value={completeForm.fuelConsumed} onChange={e => setCompleteForm({...completeForm, fuelConsumed: e.target.value})} required /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Odometer End (km) *</label><Input type="number" value={completeForm.odometerEnd} onChange={e => setCompleteForm({...completeForm, odometerEnd: e.target.value})} required /></div>
            <DialogFooter><Button variant="outline" type="button" onClick={() => setShowComplete(null)}>Cancel</Button><Button type="submit">Complete Trip</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showMap} onOpenChange={() => setShowMap(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <div className="flex items-center justify-between gap-4">
              <DialogTitle className="flex items-center gap-2"><MapIcon className="h-4 w-4" /> Trip Route</DialogTitle>
              <Button size="sm" variant="outline" className="gap-2" onClick={() => {
                if (!showMap) return
                const query = new URLSearchParams({ source: showMap.source, destination: showMap.destination, live: String(showMap.status === "DISPATCHED"), driver: (showMap.driver as any)?.name || "", vehicle: (showMap.vehicle as any)?.name || "" })
                window.open(`/map?${query.toString()}`, "_blank", "noopener,noreferrer")
              }}><Maximize2 className="h-3.5 w-3.5" /> Full screen</Button>
            </div>
            <DialogDescription>{showMap?.source} → {showMap?.destination}</DialogDescription>
          </DialogHeader>
          {showMap && <>
            {showMap.status === "DISPATCHED" && <div className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">Live demo tracking is active. The vehicle marker updates every 2.5 seconds.</div>}
            <TripMap source={showMap.source} destination={showMap.destination} isLive={showMap.status === "DISPATCHED"} driverName={(showMap.driver as any)?.name} vehicleName={(showMap.vehicle as any)?.name} />
          </>}
        </DialogContent>
      </Dialog>
    </div>
  )
}
