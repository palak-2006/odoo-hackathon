import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "../lib/api"
import { Vehicle } from "../types"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../components/ui/table"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select"
import { Skeleton } from "../components/ui/skeleton"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "../components/ui/dialog"
import { Plus, Search, Truck, Pencil, Trash2 } from "lucide-react"
import { useAuthStore } from "../store/authStore"
import { usePermissions } from "../lib/permissions"
import { DataView, DataViewToggle } from "../components/ui/data-view-toggle"

const statusVariant = (s: string) => {
  const map: Record<string, "success" | "info" | "warning" | "destructive" | "slate"> = {
    AVAILABLE: "success", ON_TRIP: "info", IN_SHOP: "warning", RETIRED: "destructive",
  }
  return map[s] || "default"
}

export default function Fleet() {
  const user = useAuthStore(s => s.user)
  const perm = usePermissions(user?.role)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [view, setView] = useState<DataView>("table")
  const [showDialog, setShowDialog] = useState(false)
  const [editVehicle, setEditVehicle] = useState<Vehicle | null>(null)
  const [form, setForm] = useState({ registrationNo: "", name: "", type: "", maxLoadCapacity: "", odometer: "", purchaseDate: "", acquisitionCost: "" })
  const qc = useQueryClient()

  const { data: vehicles = [], isLoading } = useQuery<Vehicle[]>({
    queryKey: ["vehicles"], queryFn: () => api.get("/vehicles").then(r => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post("/vehicles", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["vehicles"] }); setShowDialog(false); resetForm() },
  })
  const updateMutation = useMutation({
    mutationFn: (d: any) => api.put(`/vehicles/${d.id}`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["vehicles"] }); setShowDialog(false); setEditVehicle(null); resetForm() },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/vehicles/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicles"] }),
  })

  const resetForm = () => setForm({ registrationNo: "", name: "", type: "", maxLoadCapacity: "", odometer: "", purchaseDate: "", acquisitionCost: "" })

  const filtered = vehicles.filter(v => {
    const matchSearch = !search || v.name.toLowerCase().includes(search.toLowerCase()) || v.registrationNo.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === "all" || v.type === typeFilter
    const matchStatus = statusFilter === "all" || v.status === statusFilter
    return matchSearch && matchType && matchStatus
  })

  const openEdit = (v: Vehicle) => {
    setEditVehicle(v)
    setForm({ registrationNo: v.registrationNo, name: v.name, type: v.type, maxLoadCapacity: String(v.maxLoadCapacity), odometer: String(v.odometer), purchaseDate: (v as any).purchaseDate?.split("T")[0] || "", acquisitionCost: String(v.acquisitionCost) })
    setShowDialog(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (editVehicle) updateMutation.mutate({ id: editVehicle.id, ...form })
    else createMutation.mutate(form)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Fleet</h1>
          <p className="text-sm text-muted-foreground">Vehicle registry and lifecycle management</p>
        </div>
        <div className="flex items-center gap-2"><DataViewToggle value={view} onChange={setView} />{perm.canCreate("fleet") && (
          <Button onClick={() => { setEditVehicle(null); resetForm(); setShowDialog(true) }} className="gap-2"><Plus className="h-4 w-4" /> Add Vehicle</Button>
        )}</div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or reg no..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Truck">Truck</SelectItem>
              <SelectItem value="Van">Van</SelectItem>
              <SelectItem value="Bus">Bus</SelectItem>
              <SelectItem value="Mini Truck">Mini Truck</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[130px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="AVAILABLE">Available</SelectItem>
              <SelectItem value="ON_TRIP">On Trip</SelectItem>
              <SelectItem value="IN_SHOP">In Shop</SelectItem>
              <SelectItem value="RETIRED">Retired</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <Card className={view === "cards" ? "data-card-view" : ""}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reg No</TableHead>
                <TableHead>Name / Model</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Odometer</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Purchase Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Health</TableHead>
                <TableHead className="w-20">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>{Array.from({ length: 10 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-16" /></TableCell>)}</TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">No vehicles found.</TableCell></TableRow>
              ) : (
                filtered.map(v => (
                  <TableRow key={v.id} className={perm.canEdit("fleet") ? "cursor-pointer hover:bg-muted/50" : ""} onClick={perm.canEdit("fleet") ? () => openEdit(v) : undefined}>
                    <TableCell className="font-medium">{v.registrationNo}</TableCell>
                    <TableCell>{v.name}</TableCell>
                    <TableCell>{v.type}</TableCell>
                    <TableCell>{v.maxLoadCapacity} kg</TableCell>
                    <TableCell>{v.odometer.toLocaleString()} km</TableCell>
                    <TableCell>${v.acquisitionCost.toLocaleString()}</TableCell>
                    <TableCell>{(v as any).purchaseDate ? new Date((v as any).purchaseDate).toLocaleDateString() : "-"}</TableCell>
                    <TableCell><Badge variant={statusVariant(v.status)}>{v.status.replace("_", " ")}</Badge></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-16 rounded-full bg-muted overflow-hidden">
                          <div className={`h-full rounded-full ${(v.healthScore || 0) >= 80 ? "bg-emerald-500" : (v.healthScore || 0) >= 60 ? "bg-amber-500" : "bg-red-500"}`} style={{ width: `${v.healthScore || 0}%` }} />
                        </div>
                        <span className="text-sm font-medium">{v.healthScore || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                        {perm.canEdit("fleet") && (
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(v)}><Pencil className="h-3.5 w-3.5" /></Button>
                        )}
                        {perm.canDelete("fleet") && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(String(v.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editVehicle ? "Edit Vehicle" : "Add Vehicle"}</DialogTitle>
            <DialogDescription>Enter the vehicle details below. Registration number must be unique.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Registration No *</label>
                <Input placeholder="e.g. TRK-001" value={form.registrationNo} onChange={e => setForm({ ...form, registrationNo: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Vehicle Name *</label>
                <Input placeholder="e.g. Volvo FH16" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Type *</label>
                <Select value={form.type} onValueChange={type => setForm({ ...form, type })}><SelectTrigger><SelectValue placeholder="Select vehicle type" /></SelectTrigger><SelectContent><SelectItem value="Truck">Truck</SelectItem><SelectItem value="Van">Van</SelectItem><SelectItem value="Bus">Bus</SelectItem><SelectItem value="Mini Truck">Mini Truck</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Capacity (kg) *</label>
                <Input type="number" placeholder="e.g. 500" value={form.maxLoadCapacity} onChange={e => setForm({ ...form, maxLoadCapacity: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Odometer (km)</label>
                <Input type="number" placeholder="e.g. 15000" value={form.odometer} onChange={e => setForm({ ...form, odometer: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Purchase Date</label>
                <Input type="date" value={form.purchaseDate} onChange={e => setForm({ ...form, purchaseDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Acquisition Cost ($)</label>
                <Input type="number" placeholder="e.g. 50000" value={form.acquisitionCost} onChange={e => setForm({ ...form, acquisitionCost: e.target.value })} />
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit">{editVehicle ? "Update" : "Add Vehicle"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
