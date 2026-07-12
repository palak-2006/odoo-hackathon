import { useMemo, useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import api from "../lib/api"
import { Vehicle } from "../types"
import { Card, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "../components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Plus, Fuel, Receipt, Search } from "lucide-react"
import { useAuthStore } from "../store/authStore"
import { usePermissions } from "../lib/permissions"
import { DataView, DataViewToggle } from "../components/ui/data-view-toggle"

export default function Expenses() {
  const user = useAuthStore(s => s.user)
  const perm = usePermissions(user?.role)
  const [tab, setTab] = useState<"fuel" | "expense">("fuel")
  const [search, setSearch] = useState("")
  const [view, setView] = useState<DataView>("table")
  const [showFuel, setShowFuel] = useState(false)
  const [showExpense, setShowExpense] = useState(false)
  const [fuelForm, setFuelForm] = useState({ vehicleId: "", liters: "", cost: "", date: "" })
  const [expForm, setExpForm] = useState({ vehicleId: "", type: "", description: "", amount: "", date: "" })
  const qc = useQueryClient()

  const { data: fuelLogs = [] } = useQuery({ queryKey: ["fuel"], queryFn: () => api.get("/fuel").then(r => r.data) })
  const { data: expenses = [] } = useQuery({ queryKey: ["expenses"], queryFn: () => api.get("/expenses").then(r => r.data) })
  const { data: vehicles = [] } = useQuery<Vehicle[]>({ queryKey: ["vehicles"], queryFn: () => api.get("/vehicles").then(r => r.data) })

  const fuelMutation = useMutation({
    mutationFn: (d: any) => api.post("/fuel", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fuel"] }); setShowFuel(false); setFuelForm({ vehicleId: "", liters: "", cost: "", date: "" }) },
  })
  const expMutation = useMutation({
    mutationFn: (d: any) => api.post("/expenses", d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["expenses"] }); setShowExpense(false); setExpForm({ vehicleId: "", type: "", description: "", amount: "", date: "" }) },
  })

  const rows = useMemo(() => {
    const items = tab === "fuel" ? fuelLogs : expenses
    const query = search.trim().toLowerCase()
    if (!query) return items
    return items.filter((item: any) => [
      item.vehicle?.name || "",
      item.vehicle?.registrationNo || "",
      item.type || "",
      item.description || "",
    ].some(value => String(value).toLowerCase().includes(query)))
  }, [tab, search, fuelLogs, expenses])

  return (
    <div className="space-y-6">
      <Card className="controls-card p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4 items-center flex-1 max-w-3xl">
            <div className="flex gap-1 bg-muted p-1 rounded-lg w-fit">
              <button onClick={() => setTab("fuel")} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === "fuel" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Fuel Logs</button>
              <button onClick={() => setTab("expense")} className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${tab === "expense" ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Other Expenses</button>
            </div>
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search by vehicle, type, or description..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <DataViewToggle value={view} onChange={setView} />
            {perm.canCreate("expenses") && <Button onClick={() => setShowFuel(true)} className="gap-2"><Fuel className="h-4 w-4" /> Log Fuel</Button>}
            {perm.canCreate("expenses") && <Button onClick={() => setShowExpense(true)} variant="outline" className="gap-2"><Receipt className="h-4 w-4" /> Add Expense</Button>}
          </div>
        </div>
      </Card>

      <Card className={view === "cards" ? `data-card-view expenses-page-view ${tab === "fuel" ? "fuel-logs-view" : "other-expenses-view"}` : ""}>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {tab === "fuel" ? <><TableHead>Vehicle</TableHead><TableHead>Liters</TableHead><TableHead>Cost</TableHead><TableHead>Date</TableHead></> : <><TableHead>Vehicle</TableHead><TableHead>Type</TableHead><TableHead>Description</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead></>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No records found.</TableCell></TableRow>
              ) : rows.map((item: any, i: number) => (
                <TableRow key={i}>
                  {tab === "fuel" ? (
                    <><TableCell className="font-medium">{item.vehicle?.name || "—"}<div className="text-xs text-muted-foreground">{item.vehicle?.registrationNo || ""}</div></TableCell><TableCell>{item.liters} L</TableCell><TableCell>${item.cost}</TableCell><TableCell>{new Date(item.date).toLocaleDateString()}</TableCell></>
                  ) : (
                    <><TableCell className="font-medium">{item.vehicle?.name || "—"}</TableCell><TableCell>{item.type}</TableCell><TableCell>{item.description || "—"}</TableCell><TableCell>${item.amount}</TableCell><TableCell>{new Date(item.date).toLocaleDateString()}</TableCell></>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showFuel} onOpenChange={setShowFuel}>
        <DialogContent>
          <DialogHeader><DialogTitle>Log Fuel</DialogTitle><DialogDescription>Record fuel purchase for a vehicle.</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); fuelMutation.mutate(fuelForm) }} className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium">Vehicle *</label>
              <Select value={fuelForm.vehicleId} onValueChange={v => setFuelForm({...fuelForm, vehicleId: v})}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>{vehicles.map(v => <SelectItem key={v.id} value={String(v.id)}>{v.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">Liters *</label><Input type="number" value={fuelForm.liters} onChange={e => setFuelForm({...fuelForm, liters: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Cost ($) *</label><Input type="number" value={fuelForm.cost} onChange={e => setFuelForm({...fuelForm, cost: e.target.value})} required /></div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">Date</label><Input type="date" value={fuelForm.date} onChange={e => setFuelForm({...fuelForm, date: e.target.value})} /></div>
            <DialogFooter><Button variant="outline" type="button" onClick={() => setShowFuel(false)}>Cancel</Button><Button type="submit">Log Fuel</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showExpense} onOpenChange={setShowExpense}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Expense</DialogTitle><DialogDescription>Record toll, parking, or other operational expenses.</DialogDescription></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); expMutation.mutate(expForm) }} className="space-y-4">
            <div className="space-y-2"><label className="text-sm font-medium">Vehicle *</label>
              <Select value={expForm.vehicleId} onValueChange={v => setExpForm({...expForm, vehicleId: v})}>
                <SelectTrigger><SelectValue placeholder="Select vehicle" /></SelectTrigger>
                <SelectContent>{vehicles.map(v => <SelectItem key={v.id} value={String(v.id)}>{v.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">Type *</label><Input placeholder="Toll, Parking, etc." value={expForm.type} onChange={e => setExpForm({...expForm, type: e.target.value})} required /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Amount ($) *</label><Input type="number" value={expForm.amount} onChange={e => setExpForm({...expForm, amount: e.target.value})} required /></div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">Description</label><Input value={expForm.description} onChange={e => setExpForm({...expForm, description: e.target.value})} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Date</label><Input type="date" value={expForm.date} onChange={e => setExpForm({...expForm, date: e.target.value})} /></div>
            <DialogFooter><Button variant="outline" type="button" onClick={() => setShowExpense(false)}>Cancel</Button><Button type="submit">Add Expense</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
