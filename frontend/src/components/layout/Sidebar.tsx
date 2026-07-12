import { NavLink } from "react-router-dom"
import { cn } from "../../lib/utils"
import { useAuthStore } from "../../store/authStore"
import { canAccess } from "../../lib/permissions"
import {
  LayoutDashboard, Truck, Users, MapPin, Wrench, Fuel, BarChart3, Settings, FileText,
} from "lucide-react"

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, module: "dashboard" },
  { to: "/fleet", label: "Fleet", icon: Truck, module: "fleet" },
  { to: "/drivers", label: "Drivers", icon: Users, module: "drivers" },
  { to: "/trips", label: "Trips", icon: MapPin, module: "trips" },
  { to: "/maintenance", label: "Maintenance", icon: Wrench, module: "maintenance" },
  { to: "/expenses", label: "Fuel & Expenses", icon: Fuel, module: "expenses" },
  { to: "/reports", label: "Analytics", icon: BarChart3, module: "reports" },
  { to: "/documents", label: "Vehicle Documents", icon: FileText, module: "documents" },
  { to: "/settings", label: "Settings", icon: Settings, module: "settings" },
]

export default function Sidebar() {
  const user = useAuthStore(s => s.user)
  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-muted flex flex-col">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sidebar-muted">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Truck className="h-4 w-4 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-sidebar-foreground">TransitOps</h1>
          <p className="text-[11px] text-sidebar-foreground/60">Fleet Management</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.filter(item => canAccess(user?.role, item.module, "view")).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-foreground shadow-sm"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="px-6 py-4 border-t border-sidebar-muted">
        <p className="text-[11px] text-sidebar-foreground/40">© 2026 TransitOps</p>
      </div>
    </aside>
  )
}
