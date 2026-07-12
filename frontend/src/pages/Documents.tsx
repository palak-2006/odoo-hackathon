import { useMemo, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import api from "../lib/api"
import { Vehicle, VehicleDocument } from "../types"
import { Card, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Badge } from "../components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { FileText, Plus, Search, Download, Eye, Pencil, Trash2 } from "lucide-react"
import { DataView, DataViewToggle } from "../components/ui/data-view-toggle"

const documentTypes = [
  { value: "INSURANCE", label: "Insurance" },
  { value: "REGISTRATION", label: "Registration" },
  { value: "POLLUTION", label: "Pollution" },
  { value: "ROADWORTHINESS", label: "Roadworthiness" },
  { value: "OTHER", label: "Other" },
]

function expiryBadge(expiry?: string) {
  if (!expiry) return { label: "No expiry", variant: "slate" as const }
  const days = Math.ceil((new Date(expiry).getTime() - Date.now()) / (24 * 60 * 60 * 1000))
  if (days < 0) return { label: "Expired", variant: "destructive" as const }
  if (days <= 14) return { label: `${days} days left`, variant: "warning" as const }
  return { label: `${days} days left`, variant: "success" as const }
}

export default function Documents() {
  const qc = useQueryClient()
  const [search, setSearch] = useState("")
  const [view, setView] = useState<DataView>("table")
  const [showDialog, setShowDialog] = useState(false)
  const [editDoc, setEditDoc] = useState<VehicleDocument | null>(null)
  const [form, setForm] = useState({ vehicleId: "", documentType: "INSURANCE", fileName: "", mimeType: "", contentBase64: "", expiryDate: "", notes: "" })
  const [previewName, setPreviewName] = useState("")

  const { data: documents = [], isLoading } = useQuery<VehicleDocument[]>({
    queryKey: ["vehicle-documents"],
    queryFn: () => api.get("/documents").then(r => r.data),
  })
  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["vehicles"],
    queryFn: () => api.get("/vehicles").then(r => r.data),
  })

  const createMutation = useMutation({
    mutationFn: (payload: any) => api.post("/documents", payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["vehicle-documents"] }); setShowDialog(false); resetForm() },
  })
  const updateMutation = useMutation({
    mutationFn: (payload: any) => api.put(`/documents/${payload.id}`, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["vehicle-documents"] }); setShowDialog(false); setEditDoc(null); resetForm() },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/documents/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vehicle-documents"] }),
  })

  function resetForm() {
    setForm({ vehicleId: "", documentType: "INSURANCE", fileName: "", mimeType: "", contentBase64: "", expiryDate: "", notes: "" })
    setPreviewName("")
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return documents.filter(doc => {
      if (!q) return true
      return [
        doc.fileName,
        doc.documentType,
        (doc.vehicle as any)?.name,
        (doc.vehicle as any)?.registrationNo,
        doc.notes || "",
      ].some(value => String(value || "").toLowerCase().includes(q))
    })
  }, [documents, search])

  const openEdit = (doc: VehicleDocument) => {
    setEditDoc(doc)
    setForm({
      vehicleId: String(doc.vehicleId),
      documentType: doc.documentType,
      fileName: doc.fileName,
      mimeType: doc.mimeType,
      contentBase64: doc.contentBase64,
      expiryDate: doc.expiryDate ? doc.expiryDate.slice(0, 10) : "",
      notes: doc.notes || "",
    })
    setPreviewName(doc.fileName)
    setShowDialog(true)
  }

  const handleFile = async (file?: File | null) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || "")
      const base64 = result.includes(",") ? result.split(",")[1] : result
      setForm(prev => ({ ...prev, fileName: file.name, mimeType: file.type || "application/octet-stream", contentBase64: base64 }))
      setPreviewName(file.name)
    }
    reader.readAsDataURL(file)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = { ...form, id: editDoc?.id }
    if (editDoc) updateMutation.mutate(payload)
    else createMutation.mutate(payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Vehicle Documents</h1>
          <p className="text-sm text-muted-foreground">Insurance, registration, pollution, and roadworthiness tracking</p>
        </div>
        <div className="flex items-center gap-2">
          <DataViewToggle value={view} onChange={setView} />
          <Button className="gap-2" onClick={() => { setEditDoc(null); resetForm(); setShowDialog(true) }}>
            <Plus className="h-4 w-4" /> Add Document
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by vehicle, file, or document type..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </Card>

      <Card className={view === "cards" ? "data-card-view" : ""}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vehicle</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>File</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-28">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 6 }).map((_, j) => <TableCell key={j}>...</TableCell>)}
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No documents found.</TableCell>
                </TableRow>
              ) : (
                filtered.map(doc => {
                  const badge = expiryBadge(doc.expiryDate)
                  return (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">
                        {(doc.vehicle as any)?.name || "—"}
                        <div className="text-xs text-muted-foreground">{(doc.vehicle as any)?.registrationNo || ""}</div>
                      </TableCell>
                      <TableCell>{documentTypes.find(t => t.value === doc.documentType)?.label || doc.documentType}</TableCell>
                      <TableCell className="max-w-[220px] truncate">{doc.fileName}</TableCell>
                      <TableCell>{doc.expiryDate ? new Date(doc.expiryDate).toLocaleDateString() : "—"}</TableCell>
                      <TableCell><Badge variant={badge.variant}>{badge.label}</Badge></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => {
                            const url = `data:${doc.mimeType};base64,${doc.contentBase64}`
                            window.open(url, "_blank", "noopener,noreferrer")
                          }}>
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => {
                            const url = `data:${doc.mimeType};base64,${doc.contentBase64}`
                            const a = document.createElement("a")
                            a.href = url
                            a.download = doc.fileName
                            a.click()
                          }}>
                            <Download className="h-3.5 w-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(doc)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(String(doc.id))}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editDoc ? "Edit Document" : "Add Document"}</DialogTitle>
            <DialogDescription>Upload a vehicle document as a secure base64 file for the demo environment.</DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Vehicle</label>
                <Select value={form.vehicleId} onValueChange={value => setForm(prev => ({ ...prev, vehicleId: value }))}>
                  <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                  <SelectContent>
                    {vehicles.map(vehicle => <SelectItem key={vehicle.id} value={String(vehicle.id)}>{vehicle.name} ({vehicle.registrationNo})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Document Type</label>
                <Select value={form.documentType} onValueChange={value => setForm(prev => ({ ...prev, documentType: value }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {documentTypes.map(item => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Upload File</label>
                <Input type="file" onChange={e => handleFile(e.target.files?.[0] || null)} />
                {previewName && <p className="text-xs text-muted-foreground">{previewName}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Expiry Date</label>
                <Input type="date" value={form.expiryDate} onChange={e => setForm(prev => ({ ...prev, expiryDate: e.target.value }))} />
              </div>
              <div className="space-y-2 col-span-2">
                <label className="text-sm font-medium">Notes</label>
                <Input value={form.notes} onChange={e => setForm(prev => ({ ...prev, notes: e.target.value }))} placeholder="Optional note" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Cancel</Button>
              <Button type="submit">{editDoc ? "Update" : "Upload"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
