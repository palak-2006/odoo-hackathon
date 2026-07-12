import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "../lib/api"
import { MaintenanceLog, Vehicle } from "../types"
import { Card, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { Skeleton } from "../components/ui/skeleton"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Plus, Wrench } from "lucide-react"
import { useAuthStore } from "../store/authStore"
import { usePermissions } from "../lib/permissions"
import { DataView, DataViewToggle } from "../components/ui/data-view-toggle"

export default function Maintenance() {
  const user = useAuthStore(s => s.user)
  const perm = usePermissions(user?.role)
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [view, setView] = useState<DataView>("table")
  const [form, setForm] = useState({ vehicleId: "", description: "", cost: "" })
  const qc = useQueryClient()

  const { data: logs = [], isLoading } = useQuery<MaintenanceLog[]>({ queryKey: ["maintenance"], queryFn: () => api.get("/maintenance").then(r => r.data) })
  const { data: vehicles = [] } = useQuery<Vehicle[]>({ queryKey: ["vehicles"], queryFn: () => api.get("/vehicles").then(r => r.data) })

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post("/maintenance", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["maintenance"] }); qc.invalidateQueries({ queryKey: ["vehicles"] }); setShowModal(false); setForm({ vehicleId: "", description: "", cost: "" }) },
  })
  const closeMutation = useMutation({
    mutationFn: (id: string) => api.put(`/maintenance/${id}/close`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["maintenance"] }); qc.invalidateQueries({ queryKey: ["vehicles"] }) },
  })

  const badgeVariant = (status: string) => {
    if (status === "ACTIVE") return "warning"
    if (status === "SCHEDULED") return "info"
    return "success"
  }

  const badgeLabel = (status: string) => {
    if (status === "ACTIVE") return "In Shop"
    if (status === "SCHEDULED") return "Scheduled"
    return "Resolved"
  }

  const filtered = logs.filter(log => {
    const query = search.trim().toLowerCase()
    if (!query) return true
    return [
      (log.vehicle as any)?.name || "",
      (log.vehicle as any)?.registrationNo || "",
      log.description || "",
    ].some(value => String(value).toLowerCase().includes(query))
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Maintenance</h1>
          <p className="text-sm text-muted-foreground">Track repairs, servicing, and vehicle downtime</p>
        </div>
        <div className="flex items-center gap-2">
          <DataViewToggle value={view} onChange={setView} />
          {perm.canCreate("maintenance") && <Button onClick={() => setShowModal(true)} className="gap-2"><Plus className="h-4 w-4" /> New Record</Button>}
        </div>
      </div>

      <Card className="p-4">
        <div className="relative max-w-sm">
          <Input className="pl-3" placeholder="Search by vehicle or service..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </Card>

      <Card className={view === "cards" ? "data-card-view" : ""}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Vehicle</TableHead><TableHead>Service Type</TableHead><TableHead>Cost</TableHead><TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead className="w-24">Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i}>{Array.from({ length: 6 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-16" /></TableCell>)}</TableRow>
              )) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No maintenance records.</TableCell></TableRow>
              ) : filtered.map(log => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{(log.vehicle as any)?.name || "—"}<div className="text-xs text-muted-foreground">{(log.vehicle as any)?.registrationNo || ""}</div></TableCell>
                  <TableCell>{log.description}</TableCell>
                  <TableCell>${log.cost}</TableCell>
                  <TableCell>{new Date(log.date).toLocaleDateString()}</TableCell>
                  <TableCell><Badge variant={badgeVariant(log.status)}>{badgeLabel(log.status)}</Badge></TableCell>
                  <TableCell>{log.status === "ACTIVE" && perm.canEdit("maintenance") && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => closeMutation.mutate(String(log.id))}>Close</Button>}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Maintenance Record</DialogTitle><DialogDescription>Select a vehicle and describe the service needed.</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); createMutation.mutate(form) }} className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium">Vehicle *</label>
              <Select value={form.vehicleId} onValueChange={v => setForm({...form, vehicleId: v})}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>{vehicles.filter(v => v.status !== "RETIRED").map(v => <SelectItem key={v.id} value={String(v.id)}>{v.name} ({v.registrationNo})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">Service Description *</label><Input placeholder="e.g. Oil Change, Brake Repair" value={form.description} onChange={e => setForm({...form, description: e.target.value})} required /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Cost ($)</label><Input type="number" value={form.cost} onChange={e => setForm({...form, cost: e.target.value})} /></div>
            <DialogFooter><Button variant="outline" type="button" onClick={() => setShowModal(false)}>Cancel</Button><Button type="submit">Create</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
