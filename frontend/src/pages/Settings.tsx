import { useAuth } from "../context/AuthContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "../components/ui/table"
import { Separator } from "../components/ui/separator"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "../components/ui/select"
import { Shield, Users, Building2, Bell, Palette, Key } from "lucide-react"
import { useState } from "react"

const tabs = ["General", "User Management", "Roles & Permissions", "Notifications", "Appearance"]

export default function Settings() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("General")

  const roleColor = (role: string) => {
    const map: Record<string, "success" | "info" | "warning" | "default" | "destructive"> = {
      FLEET_MANAGER: "info", DISPATCHER: "warning", SAFETY_OFFICER: "success", FINANCIAL_ANALYST: "default", ADMIN: "destructive",
    }
    return map[role] || "default"
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage system configuration and user permissions</p>
      </div>

      <div className="flex gap-2 flex-wrap border-b pb-px">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${activeTab === tab ? "bg-card border border-b-white border-border text-foreground -mb-px" : "text-muted-foreground hover:text-foreground"}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "General" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Company Settings</CardTitle>
            <CardDescription>Configure your organization details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">Depot Name</label><Input placeholder="Your Company" defaultValue="TransitOps HQ" /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Currency</label>
                <Select defaultValue="USD"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD ($)</SelectItem><SelectItem value="EUR">EUR (€)</SelectItem><SelectItem value="INR">INR (₹)</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Distance Unit</label>
                <Select defaultValue="km"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="km">Kilometers</SelectItem><SelectItem value="mi">Miles</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Time Zone</label>
                <Select defaultValue="utc"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="utc">UTC</SelectItem><SelectItem value="est">EST</SelectItem><SelectItem value="pst">PST</SelectItem></SelectContent></Select>
              </div>
            </div>
            <Button className="mt-2">Save Changes</Button>
          </CardContent>
        </Card>
      )}

      {activeTab === "User Management" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4" /> Users</CardTitle>
            <CardDescription>Manage user accounts and their roles</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead className="w-20">Actions</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">{user?.name || "—"}</TableCell>
                  <TableCell>{user?.email || "—"}</TableCell>
                  <TableCell><Badge variant={roleColor(user?.role || "")}>{user?.role?.replace("_", " ") || "—"}</Badge></TableCell>
                  <TableCell><Badge variant="success">Active</Badge></TableCell>
                  <TableCell><Button variant="ghost" size="sm">Edit</Button></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === "Roles & Permissions" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield className="h-4 w-4" /> Permission Matrix</CardTitle>
            <CardDescription>Role-based access control configuration</CardDescription>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Module</TableHead>
                  <TableHead>Fleet Manager</TableHead>
                  <TableHead>Dispatcher</TableHead>
                  <TableHead>Safety Officer</TableHead>
                  <TableHead>Finance</TableHead>
                  <TableHead>Admin</TableHead>
                </TableRow>
              </TableHeader>
              {(() => {
                const permMatrix: Record<string, string[]> = {
                  "Dashboard": ["Full","Full","Full","Full","Full"],
                  "Fleet": ["Full","View","View","View","Full"],
                  "Drivers": ["Full","View","Full","No","Full"],
                  "Trips": ["Full","Full","View","No","Full"],
                  "Maintenance": ["Full","View","View","View","Full"],
                  "Fuel & Expenses": ["View","View","No","Full","Full"],
                  "Reports": ["View","View","View","Full","Full"],
                  "Settings": ["No","No","No","No","Full"],
                }
                const permVariant = (p: string) => p === "Full" ? "success" as const : p === "View" ? "info" as const : "destructive" as const
                return (
                  <TableBody>
                    {Object.entries(permMatrix).map(([mod, perms]) => (
                      <TableRow key={mod}>
                        <TableCell className="font-medium">{mod}</TableCell>
                        {perms.map((perm, i) => (
                          <TableCell key={i}>
                            <Badge variant={permVariant(perm)} className="text-[10px] px-1.5 py-0">{perm}</Badge>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                )
              })()}
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === "Notifications" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bell className="h-4 w-4" /> Notification Preferences</CardTitle>
            <CardDescription>Configure what alerts you receive</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {["License Expiry Reminders", "Maintenance Due Alerts", "Trip Completion Reports", "Safety Score Changes"].map(item => (
              <div key={item} className="flex items-center justify-between py-2">
                <span className="text-sm">{item}</span>
                <Select defaultValue="email">
                  <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="inapp">In-App</SelectItem>
                    <SelectItem value="both">Both</SelectItem>
                    <SelectItem value="none">Off</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
            <Button className="mt-2">Save Preferences</Button>
          </CardContent>
        </Card>
      )}

      {activeTab === "Appearance" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Palette className="h-4 w-4" /> Appearance</CardTitle>
            <CardDescription>Customize the dashboard look and feel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between"><span className="text-sm font-medium">Theme</span>
              <Select defaultValue="light">
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="light">Light</SelectItem><SelectItem value="dark">Dark</SelectItem><SelectItem value="system">System</SelectItem></SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="flex items-center justify-between"><span className="text-sm font-medium">Compact Mode</span>
              <Select defaultValue="off">
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="on">On</SelectItem><SelectItem value="off">Off</SelectItem></SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
