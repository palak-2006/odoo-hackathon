import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "../lib/api"
import { Driver } from "../types"
import { Card, CardContent } from "../components/ui/card"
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
import { Plus, Search, Pencil, Trash2, Shield, Phone } from "lucide-react"
import { useAuthStore } from "../store/authStore"
import { usePermissions } from "../lib/permissions"
import { DataView, DataViewToggle } from "../components/ui/data-view-toggle"

const statusVariant = (s: string) => ({
  AVAILABLE: "success" as const, ON_TRIP: "info" as const, OFF_DUTY: "slate" as const, SUSPENDED: "destructive" as const,
})[s] || "default"

export default function Drivers() {
  const [search, setSearch] = useState("")
  const [view, setView] = useState<DataView>("table")
  const [showModal, setShowModal] = useState(false)
  const [edit, setEdit] = useState<Driver | null>(null)
  const [form, setForm] = useState({ name: "", licenseNumber: "", licenseCategory: "", licenseExpiry: "", contactNumber: "", emergencyContact: "", safetyScore: "100", tripCompletionRate: "100" })
  const qc = useQueryClient()
  const user = useAuthStore(s => s.user)
  const perm = usePermissions(user?.role)

  const { data: drivers = [], isLoading } = useQuery<Driver[]>({ queryKey: ["drivers"], queryFn: () => api.get("/drivers").then(r => r.data) })

  const createMutation = useMutation({
    mutationFn: (d: any) => api.post("/drivers", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["drivers"] }); setShowModal(false); resetForm() },
  })
  const updateMutation = useMutation({
    mutationFn: (d: any) => api.put(`/drivers/${d.id}`, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["drivers"] }); setShowModal(false); setEdit(null); resetForm() },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/drivers/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["drivers"] }),
  })

  const resetForm = () => setForm({ name: "", licenseNumber: "", licenseCategory: "", licenseExpiry: "", contactNumber: "", emergencyContact: "", safetyScore: "100", tripCompletionRate: "100" })

  const filtered = drivers.filter(d => !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.licenseNumber.toLowerCase().includes(search.toLowerCase()))

  const openEdit = (d: Driver) => {
    setEdit(d); setForm({ name: d.name, licenseNumber: d.licenseNumber, licenseCategory: d.licenseCategory, licenseExpiry: d.licenseExpiry.split("T")[0], contactNumber: d.contactNumber, emergencyContact: d.emergencyContact || "", safetyScore: String(d.safetyScore), tripCompletionRate: String(d.tripCompletionRate || 100) }); setShowModal(true)
  }

  const safetyColor = (score: number | undefined) => (score ?? 0) >= 80 ? "text-emerald-600" : (score ?? 0) >= 60 ? "text-amber-600" : "text-red-600"
  const safetyBg = (score: number | undefined) => (score ?? 0) >= 80 ? "bg-emerald-500" : (score ?? 0) >= 60 ? "bg-amber-500" : "bg-red-500"
  const completionColor = (rate: number | undefined) => (rate ?? 0) >= 80 ? "text-emerald-600" : (rate ?? 0) >= 60 ? "text-amber-600" : "text-red-600"

  const expiryMeta = (expiry: string) => {
    const days = Math.ceil((new Date(expiry).getTime() - Date.now()) / 86400000)
    if (days < 0) return { label: "Expired", cls: "text-red-600 font-semibold", icon: "🔴" }
    if (days <= 30) return { label: `${days}d left`, cls: "text-amber-600 font-semibold", icon: "⚠️" }
    return { label: new Date(expiry).toLocaleDateString(), cls: "text-foreground", icon: null }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-semibold tracking-tight">Drivers</h1><p className="text-sm text-muted-foreground">Driver profiles, licenses, and safety compliance</p></div>
        <div className="flex items-center gap-2"><DataViewToggle value={view} onChange={setView} />{perm.canCreate("drivers") && (
          <Button onClick={() => { setEdit(null); resetForm(); setShowModal(true) }} className="gap-2"><Plus className="h-4 w-4" /> Add Driver</Button>
        )}</div>
      </div>

      <Card className="p-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or license..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
      </Card>

      <Card className={view === "cards" ? "data-card-view" : ""}><CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Name</TableHead><TableHead>License No</TableHead><TableHead>Category</TableHead><TableHead>Expiry</TableHead><TableHead>Safety</TableHead><TableHead>Trip Completion</TableHead><TableHead>Contact</TableHead><TableHead>Emergency Contact</TableHead><TableHead>Status</TableHead><TableHead className="w-20">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (<TableRow key={i}>{Array.from({ length: 10 }).map((_, j) => <TableCell key={j}><Skeleton className="h-4 w-16" /></TableCell>)}</TableRow>)) :
             filtered.length === 0 ? <TableRow><TableCell colSpan={10} className="text-center py-8 text-muted-foreground">No drivers found.</TableCell></TableRow> :
             filtered.map(d => (
              <TableRow key={d.id} className={perm.canEdit("drivers") ? "cursor-pointer hover:bg-muted/50" : ""} onClick={perm.canEdit("drivers") ? () => openEdit(d) : undefined}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell className="font-mono text-xs">{d.licenseNumber}</TableCell>
                <TableCell>{d.licenseCategory}</TableCell>
                <TableCell>
                  {(() => { const m = expiryMeta(d.licenseExpiry); return <span className={`flex items-center gap-1 ${m.cls}`}>{m.icon && <span>{m.icon}</span>}{m.label}</span> })()}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 min-w-[80px]">
                    <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div className={`h-full rounded-full ${safetyBg(d.safetyScore)}`} style={{ width: `${d.safetyScore}%` }} />
                    </div>
                    <span className={`text-xs font-medium w-7 text-right ${safetyColor(d.safetyScore)}`}>{d.safetyScore}</span>
                  </div>
                </TableCell>
                <TableCell><span className={`font-medium ${completionColor(d.tripCompletionRate)}`}>{d.tripCompletionRate}%</span></TableCell>
                <TableCell className="flex items-center gap-1"><Phone className="h-3 w-3 text-muted-foreground" />{d.contactNumber}</TableCell>
                <TableCell>{d.emergencyContact}</TableCell>
                <TableCell><Badge variant={statusVariant(d.status)}>{d.status.replace("_", " ")}</Badge></TableCell>
                <TableCell><div className="flex gap-1" onClick={e => e.stopPropagation()}>
                  {perm.canEdit("drivers") && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(d)}><Pencil className="h-3.5 w-3.5" /></Button>
                  )}
                  {perm.canDelete("drivers") && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(String(d.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                  )}
                </div></TableCell>
              </TableRow>
             ))}
          </TableBody>
        </Table>
      </CardContent></Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader><DialogTitle>{edit ? "Edit Driver" : "Add Driver"}</DialogTitle><DialogDescription>Enter driver details and license information.</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); edit ? updateMutation.mutate({ id: edit.id, ...form }) : createMutation.mutate(form) }} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">Full Name *</label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">License No *</label><Input value={form.licenseNumber} onChange={e => setForm({...form, licenseNumber: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">License Category *</label><Input placeholder="A, B, C..." value={form.licenseCategory} onChange={e => setForm({...form, licenseCategory: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Expiry Date *</label><Input type="date" value={form.licenseExpiry} onChange={e => setForm({...form, licenseExpiry: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Contact No *</label><Input value={form.contactNumber} onChange={e => setForm({...form, contactNumber: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Emergency Contact</label><Input value={form.emergencyContact} onChange={e => setForm({...form, emergencyContact: e.target.value})} /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Trip Completion %</label><Input type="number" min="0" max="100" value={form.tripCompletionRate} onChange={e => setForm({...form, tripCompletionRate: e.target.value})} /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Safety Score</label><Input type="number" min="0" max="100" value={form.safetyScore} onChange={e => setForm({...form, safetyScore: e.target.value})} /></div>
            </div>
            <DialogFooter><Button variant="outline" type="button" onClick={() => setShowModal(false)}>Cancel</Button><Button type="submit">{edit ? "Update" : "Add Driver"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
