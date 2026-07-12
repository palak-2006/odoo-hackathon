import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import api from "../lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell,
} from "recharts"
import { Download, TrendingUp, Gauge, DollarSign, PieChart as PieIcon } from "lucide-react"
import { CarbonReport, OperationalCost } from "../types"
import { useAuthStore } from "../store/authStore"
import { usePermissions } from "../lib/permissions"
import { DataView, DataViewToggle } from "../components/ui/data-view-toggle"

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"]

export default function Reports() {
  const [view, setView] = useState<DataView>("cards")
  const user = useAuthStore(s => s.user)
  const perm = usePermissions(user?.role)
  const { data: carbon } = useQuery<CarbonReport>({ queryKey: ["carbon"], queryFn: () => api.get("/reports/carbon").then(r => r.data) })
  const { data: costs = [] } = useQuery<OperationalCost[]>({ queryKey: ["opcost"], queryFn: () => api.get("/reports/operational-cost").then(r => r.data) })
  const { data: efficiency } = useQuery({ queryKey: ["efficiency"], queryFn: () => api.get("/reports/fuel-efficiency").then(r => r.data) })
  const { data: kpi } = useQuery({ queryKey: ["kpi"], queryFn: () => api.get("/reports/kpi").then(r => r.data) })

  const handleCSV = () => {
    if (!costs.length) return
    const headers = "Vehicle,Reg No,Fuel Cost,Maintenance Cost,Total Cost,ROI %\n"
    const rows = costs.map(c => `${c.name},${c.registrationNo},${c.fuelCost},${c.maintenanceCost},${c.totalCost},${c.roi}`).join("\n")
    const blob = new Blob([headers + rows], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a"); a.href = url; a.download = "transitops-report.csv"; a.click()
  }

  const pieData = kpi ? [
    { name: "On Trip", value: kpi.activeVehicles }, { name: "Available", value: kpi.availableVehicles },
    { name: "In Shop", value: kpi.inShopVehicles }, { name: "Other", value: Math.max(0, kpi.totalVehicles - kpi.activeVehicles - kpi.availableVehicles - kpi.inShopVehicles) },
  ].filter(d => d.value > 0) : []

  const topByCost = [...costs].sort((a, b) => b.totalCost - a.totalCost).slice(0, 3)
  const topByROI = [...costs].sort((a, b) => b.roi - a.roi).slice(0, 3)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-semibold tracking-tight">Reports & Analytics</h1><p className="text-sm text-muted-foreground">Operational insights and performance metrics</p></div>
        <div className="flex items-center gap-2"><DataViewToggle value={view} onChange={setView} />{perm.canCreate("reports") && (
          <Button onClick={handleCSV} variant="outline" className="gap-2"><Download className="h-4 w-4" /> Export CSV</Button>
        )}</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500"><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-xs text-muted-foreground">Fuel Efficiency</span><TrendingUp className="h-4 w-4 text-blue-500" /></div>
          <p className="text-xl font-bold">{efficiency?.length ? (efficiency.reduce((s: number, e: any) => s + parseFloat(e.efficiency || 0), 0) / efficiency.length).toFixed(1) : 0} km/L</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-emerald-500"><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-xs text-muted-foreground">Fleet Utilization</span><Gauge className="h-4 w-4 text-emerald-500" /></div>
          <p className="text-xl font-bold">{kpi?.fleetUtilization || 0}%</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-amber-500"><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-xs text-muted-foreground">Total Op. Cost</span><DollarSign className="h-4 w-4 text-amber-500" /></div>
          <p className="text-xl font-bold">${costs.reduce((s: number, c: any) => s + c.totalCost, 0).toLocaleString()}</p>
        </CardContent></Card>
        <Card className="border-l-4 border-l-purple-500"><CardContent className="p-4">
          <div className="flex items-center justify-between mb-1"><span className="text-xs text-muted-foreground">Vehicle ROI</span><PieIcon className="h-4 w-4 text-purple-500" /></div>
          <p className="text-xl font-bold">{costs.length ? (costs.reduce((s: number, c: any) => s + c.roi, 0) / costs.length).toFixed(1) : 0}%</p>
        </CardContent></Card>
      </div>

      {view === "cards" ? <><div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle className="text-base">Fuel Efficiency (km/L)</CardTitle></CardHeader>
          <CardContent><ResponsiveContainer width="100%" height={250}><BarChart data={(efficiency || []).slice(0, 8)}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="vehicleName" /><YAxis /><Tooltip /><Bar dataKey="efficiency" fill="#3B82F6" radius={[4,4,0,0]} /></BarChart></ResponsiveContainer></CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="text-base">Operational Cost Breakdown</CardTitle></CardHeader>
          <CardContent><ResponsiveContainer width="100%" height={250}><BarChart data={costs.slice(0, 8)}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="fuelCost" fill="#F59E0B" stackId="a" name="Fuel" /><Bar dataKey="maintenanceCost" fill="#EF4444" stackId="a" name="Maintenance" /></BarChart></ResponsiveContainer></CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="text-base">Vehicle Usage Distribution</CardTitle></CardHeader>
          <CardContent><ResponsiveContainer width="100%" height={250}><PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>{pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="text-base">Vehicle ROI</CardTitle></CardHeader>
          <CardContent><ResponsiveContainer width="100%" height={250}><LineChart data={costs.slice(0, 8)}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Line type="monotone" dataKey="roi" stroke="#10B981" strokeWidth={2} name="ROI %" /></LineChart></ResponsiveContainer></CardContent>
        </Card>
      </div>

      <Card><CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart className="h-4 w-4 text-emerald-500" /> Carbon Intelligence</CardTitle></CardHeader>
        <CardContent>
          {carbon ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-4 text-center"><p className="text-2xl font-bold text-emerald-600">{carbon.totalCO2} kg</p><p className="text-xs text-muted-foreground">Total CO₂ Emissions</p></div>
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 text-center"><p className="text-2xl font-bold text-blue-600">{carbon.totalTrips}</p><p className="text-xs text-muted-foreground">Trips Tracked</p></div>
              <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-4 text-center"><p className="text-2xl font-bold text-purple-600">{carbon.totalTrips > 0 ? (carbon.totalCO2 / carbon.totalTrips).toFixed(1) : 0} kg</p><p className="text-xs text-muted-foreground">Avg per Trip</p></div>
            </div>
          ) : <p className="text-muted-foreground text-sm">Complete trips with fuel data to see carbon impact.</p>}
        </CardContent>
      </Card></> : (
        <Card>
          <CardHeader><CardTitle className="text-base">Vehicle operational costs</CardTitle></CardHeader>
          <CardContent className="p-0"><Table><TableHeader><TableRow><TableHead>Vehicle</TableHead><TableHead>Registration</TableHead><TableHead>Fuel</TableHead><TableHead>Maintenance</TableHead><TableHead>Total cost</TableHead><TableHead>ROI</TableHead></TableRow></TableHeader><TableBody>
            {costs.map(cost => <TableRow key={cost.vehicleId}><TableCell className="font-medium">{cost.name}</TableCell><TableCell>{cost.registrationNo}</TableCell><TableCell>₹{cost.fuelCost.toLocaleString()}</TableCell><TableCell>₹{cost.maintenanceCost.toLocaleString()}</TableCell><TableCell>₹{cost.totalCost.toLocaleString()}</TableCell><TableCell>{cost.roi}%</TableCell></TableRow>)}
          </TableBody></Table></CardContent>
        </Card>
      )}

      {costs.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Vehicle Rankings</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-3">Most Expensive Vehicles</h4>
                <ol className="space-y-2">
                  {topByCost.map((v, i) => (
                    <li key={v.vehicleId} className="flex items-center justify-between text-sm">
                      <span><span className="font-medium">{i + 1}.</span> {v.name} <span className="text-muted-foreground">({v.registrationNo})</span></span>
                      <span className="font-semibold">${v.totalCost.toLocaleString()}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-3">Highest ROI</h4>
                <ol className="space-y-2">
                  {topByROI.map((v, i) => (
                    <li key={v.vehicleId} className="flex items-center justify-between text-sm">
                      <span><span className="font-medium">{i + 1}.</span> {v.name} <span className="text-muted-foreground">({v.registrationNo})</span></span>
                      <span className="font-semibold">{v.roi}%</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
