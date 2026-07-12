import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuthStore } from "../store/authStore"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Truck, Eye, EyeOff, Loader2, ShieldCheck, ArrowLeft } from "lucide-react"

const roles = [
  { value: "FLEET_MANAGER", label: "Fleet Manager" },
  { value: "DISPATCHER", label: "Dispatcher" },
  { value: "SAFETY_OFFICER", label: "Safety Officer" },
  { value: "FINANCIAL_ANALYST", label: "Financial Analyst" },
]

export default function Signup() {
  const signup = useAuthStore(s => s.signup)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [selectedRole, setSelectedRole] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const errors: Record<string, string> = {}
    if (!name.trim()) errors.name = "Name is required"
    if (!email) errors.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Invalid email format"
    if (!password) errors.password = "Password is required"
    else if (password.length < 6) errors.password = "Must be at least 6 characters"
    if (!selectedRole) errors.role = "Select your role"
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!validate()) return
    setLoading(true)
    try {
      await signup(email, password, name, selectedRole)
    } catch (err: any) {
      setError(err.response?.data?.error || "Signup failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-sidebar via-sidebar to-sidebar-muted flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.08),transparent_50%)]" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-2xl bg-primary shadow-lg shadow-primary/25 flex items-center justify-center">
              <Truck className="h-5.5 w-5.5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-sidebar-foreground">TransitOps</h1>
              <p className="text-xs text-sidebar-foreground/60">Smart Transport Operations Platform</p>
            </div>
          </div>
          <p className="text-sidebar-foreground/80 text-sm leading-relaxed max-w-md">
            Join the platform and start managing your fleet operations with powerful tools for vehicle tracking, driver management, dispatching, and analytics.
          </p>
          <div className="mt-10 space-y-4">
            <p className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">AVAILABLE ROLES</p>
            {roles.map(r => (
              <div key={r.value} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                <p className="text-sm text-sidebar-foreground/80">{r.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative space-y-1 text-xs text-sidebar-foreground/40">
          <p>Version 1.0.0</p>
          <p>&copy; 2026 TransitOps. All rights reserved.</p>
          <div className="flex items-center gap-1.5 mt-2">
            <ShieldCheck className="h-3 w-3 text-emerald-400" />
            <span className="text-emerald-400/80">RBAC Enabled</span>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 bg-gradient-to-br from-background via-background to-muted/30">
        <div className="w-full max-w-sm space-y-6">
          <div className="lg:hidden text-center mb-4">
            <div className="flex justify-center mb-3">
              <div className="w-14 h-14 rounded-2xl bg-primary shadow-lg shadow-primary/25 flex items-center justify-center">
                <Truck className="h-7 w-7 text-white" />
              </div>
            </div>
            <h1 className="text-xl font-bold">TransitOps</h1>
            <p className="text-xs text-muted-foreground">Smart Transport Operations Platform</p>
          </div>

          <div>
            <h2 className="text-lg font-semibold">Create account</h2>
            <p className="text-sm text-muted-foreground">Fill in the details to get started</p>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 text-sm text-destructive flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="John Doe" value={name} onChange={e => { setName(e.target.value); setFieldErrors(f => ({ ...f, name: "" })) }} className={`h-10 ${fieldErrors.name ? "border-destructive" : ""}`} />
              {fieldErrors.name && <p className="text-xs text-destructive">{fieldErrors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="john@company.com" value={email} onChange={e => { setEmail(e.target.value); setFieldErrors(f => ({ ...f, email: "" })) }} className={`h-10 ${fieldErrors.email ? "border-destructive" : ""}`} />
              {fieldErrors.email && <p className="text-xs text-destructive">{fieldErrors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => { setPassword(e.target.value); setFieldErrors(f => ({ ...f, password: "" })) }} className={`h-10 pr-10 ${fieldErrors.password ? "border-destructive" : ""}`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && <p className="text-xs text-destructive">{fieldErrors.password}</p>}
            </div>

            <div className="space-y-2">
              <Label>Role</Label>
              <div className="grid grid-cols-2 gap-2">
                {roles.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => { setSelectedRole(r.value); setFieldErrors(f => ({ ...f, role: "" })) }}
                    className={`px-3 py-2.5 text-sm font-medium rounded-xl border text-left transition-all duration-150 ${
                      selectedRole === r.value
                        ? "border-primary bg-primary/5 text-primary shadow-sm"
                        : "border-border hover:border-primary/40 hover:bg-accent/50 text-muted-foreground"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              {fieldErrors.role && <p className="text-xs text-destructive">{fieldErrors.role}</p>}
            </div>

            <Button type="submit" className="w-full h-10" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Creating account...</> : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline font-medium inline-flex items-center gap-1">
              Sign in <ArrowLeft className="h-3 w-3" />
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
