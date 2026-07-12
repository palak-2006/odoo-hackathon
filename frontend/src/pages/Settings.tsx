import { useState } from "react"
import { useAuthStore } from "../store/authStore"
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
import { Shield, Users, Building2, Bell, Palette, Save } from "lucide-react"
import { useTheme } from "../context/ThemeContext"

const tabs = ["General", "User Management", "Roles & Permissions", "Notifications", "Appearance"]

const roleColor = (role: string) => {
  const map: Record<string, "success" | "info" | "warning" | "default" | "destructive"> = {
    FLEET_MANAGER: "info", DISPATCHER: "warning", SAFETY_OFFICER: "success", FINANCIAL_ANALYST: "default", ADMIN: "destructive",
  }
  return map[role] || "default"
}

const permMatrix: Record<string, string[]> = {
  Dashboard: ["Full", "Full", "Full", "Full", "Full"],
  Fleet: ["Full", "View", "View", "View", "Full"],
  Drivers: ["View", "View", "Full", "No", "Full"],
  Trips: ["View", "Full", "View", "No", "Full"],
  Maintenance: ["Full", "View", "View", "View", "Full"],
  "Fuel & Expenses": ["View", "View", "No", "Full", "Full"],
  Reports: ["View", "View", "View", "Full", "Full"],
  Documents: ["Full", "Full", "Full", "Full", "Full"],
  Settings: ["View", "View", "View", "View", "View"],
}

const permVariant = (p: string) =>
  p === "Full" ? "success" as const : p === "View" ? "info" as const : "destructive" as const

export default function Settings() {
  const user = useAuthStore(s => s.user)
  const [activeTab, setActiveTab] = useState("General")
  const { theme, setTheme } = useTheme()
  const readOnly = user?.role !== "ADMIN"

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between border-b pb-px">
        <div className="flex gap-2 flex-wrap">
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
        {readOnly && <Badge variant="info" className="mb-2">View only</Badge>}
      </div>

      {activeTab === "General" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Building2 className="h-4 w-4" /> Company Settings</CardTitle>
            <CardDescription>
              {readOnly 
                ? "Organization details are visible here, but editing is disabled for this demo." 
                : "Manage organizational details and depot configurations."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><label className="text-sm font-medium">Depot Name</label><Input placeholder="Your Company" defaultValue="TransitOps HQ" disabled={readOnly} /></div>
              <div className="space-y-2"><label className="text-sm font-medium">Currency</label>
                <Select defaultValue="USD" disabled={readOnly}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="USD">USD ($)</SelectItem><SelectItem value="EUR">EUR</SelectItem><SelectItem value="INR">INR</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Distance Unit</label>
                <Select defaultValue="km" disabled={readOnly}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="km">Kilometers</SelectItem><SelectItem value="mi">Miles</SelectItem></SelectContent></Select>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">Time Zone</label>
                <Select defaultValue="utc" disabled={readOnly}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="utc">UTC</SelectItem><SelectItem value="est">EST</SelectItem><SelectItem value="pst">PST</SelectItem></SelectContent></Select>
              </div>
            </div>
            {!readOnly && (
              <div className="flex justify-end mt-6">
                <Button className="gap-2"><Save className="h-4 w-4" /> Save Changes</Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "User Management" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="h-4 w-4" /> Users</CardTitle>
            <CardDescription>Current user details are shown here without edit actions.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">{user?.name || "—"}</TableCell>
                  <TableCell>{user?.email || "—"}</TableCell>
                  <TableCell><Badge variant={roleColor(user?.role || "")}>{user?.role?.replace("_", " ") || "—"}</Badge></TableCell>
                  <TableCell><Badge variant="success">Active</Badge></TableCell>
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
            <CardDescription>Role-based access control configuration is displayed read only.</CardDescription>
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
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === "Notifications" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bell className="h-4 w-4" /> Notification Preferences</CardTitle>
            <CardDescription>
              {readOnly ? "Preferences are visible, but editing is disabled." : "Manage alert preferences and notifications."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {["License Expiry Reminders", "Maintenance Due Alerts", "Trip Completion Reports", "Safety Score Changes"].map(item => (
              <div key={item} className="flex items-center justify-between py-2">
                <span className="text-sm">{item}</span>
                <Select defaultValue="email" disabled={readOnly}>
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
            {!readOnly && (
              <div className="flex justify-end mt-6">
                <Button className="gap-2"><Save className="h-4 w-4" /> Save Changes</Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "Appearance" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Palette className="h-4 w-4" /> Appearance</CardTitle>
            <CardDescription>Theme remains configurable so the UI stays usable for everyone.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Theme</span>
              <Select value={theme} onValueChange={value => setTheme(value as "light" | "dark" | "system")}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="light">Light</SelectItem><SelectItem value="dark">Dark</SelectItem><SelectItem value="system">System</SelectItem></SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Compact Mode</span>
              <Select defaultValue="off" disabled={readOnly}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="on">On</SelectItem><SelectItem value="off">Off</SelectItem></SelectContent>
              </Select>
            </div>
            {!readOnly && (
              <div className="flex justify-end mt-6">
                <Button className="gap-2"><Save className="h-4 w-4" /> Save Changes</Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
