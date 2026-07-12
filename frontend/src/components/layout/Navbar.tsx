import { useAuthStore } from "../../store/authStore"
import { useTheme } from "../../context/ThemeContext"
import { Avatar, AvatarFallback } from "../ui/avatar"
import { Button } from "../ui/button"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import { Bell, Moon, Sun, LogOut, User, Settings } from "lucide-react"
import { useNavigate, useLocation } from "react-router-dom"

const routeMeta: Record<string, { title: string; description: string }> = {
  "/": { title: "Dashboard", description: "Real-time fleet operations overview" },
  "/fleet": { title: "Fleet", description: "Vehicle registry and lifecycle management" },
  "/drivers": { title: "Drivers", description: "Driver profiles, licenses, and safety compliance" },
  "/trips": { title: "Trips", description: "Create, dispatch, and monitor transportation trips" },
  "/maintenance": { title: "Maintenance", description: "Track repairs, servicing, and vehicle downtime" },
  "/expenses": { title: "Fuel & Expenses", description: "Track operational costs per vehicle and trip" },
  "/reports": { title: "Reports & Analytics", description: "Operational insights and performance metrics" },
  "/documents": { title: "Vehicle Documents", description: "Insurance, registration, pollution, and roadworthiness tracking" },
  "/settings": { title: "Settings", description: "View system configuration and personal appearance preferences" },
  "/map": { title: "Live Map", description: "Real-time vehicle location and route tracking" },
}

export default function Navbar() {
  const user = useAuthStore(s => s.user)
  const logout = useAuthStore(s => s.logout)
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase() || "U"
  const meta = routeMeta[location.pathname] || { title: "TransitOps", description: "" }

  return (
    <header className="sticky top-0 z-30 h-16 bg-background border-b border-border flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <span className="text-sm font-semibold">TO</span>
        </div>
        <div>
          <h1 className="text-base font-semibold leading-none">{meta.title}</h1>
          {meta.description && <p className="text-xs text-muted-foreground mt-1">{meta.description}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative" onClick={() => {}}>
          <Bell className="h-4 w-4" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-destructive rounded-full" />
        </Button>
        <Button variant="ghost" size="icon" onClick={toggle}>
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 pl-3 pr-1 py-1 rounded-lg hover:bg-accent transition-colors">
              <div className="text-right">
                <p className="text-sm font-medium leading-tight">{user?.name}</p>
                <p className="text-[11px] text-muted-foreground capitalize">{user?.role?.replace("_", " ").toLowerCase()}</p>
              </div>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">{initials}</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/settings")}>
              <User className="h-4 w-4 mr-2" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate("/settings")}>
              <Settings className="h-4 w-4 mr-2" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive">
              <LogOut className="h-4 w-4 mr-2" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
