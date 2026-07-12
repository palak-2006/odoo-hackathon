import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuthStore } from "../store/authStore"
import api from "../lib/api"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Truck, Eye, EyeOff, Loader2, ShieldCheck, ArrowRight } from "lucide-react"

const roles = [
  { value: "FLEET_MANAGER", label: "Fleet Manager", desc: "Vehicle & fleet oversight" },
  { value: "DISPATCHER", label: "Dispatcher", desc: "Trip dispatch & monitoring" },
  { value: "SAFETY_OFFICER", label: "Safety Officer", desc: "Compliance & driver safety" },
  { value: "FINANCIAL_ANALYST", label: "Financial Analyst", desc: "Cost & expense analytics" },
]

function inferRoleFromEmail(email: string) {
  const local = email.trim().toLowerCase().split("@")[0]
  if (local.includes("fleet")) return "FLEET_MANAGER"
  if (local.includes("dispatch")) return "DISPATCHER"
  if (local.includes("safety")) return "SAFETY_OFFICER"
  if (local.includes("finance")) return "FINANCIAL_ANALYST"
  if (local.includes("admin")) return "ADMIN"
  return ""
}

export default function Login() {
  const login = useAuthStore(s => s.login)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [selectedRole, setSelectedRole] = useState("")
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotSent, setForgotSent] = useState(false)

  const validate = () => {
    const errors: Record<string, string> = {}
    if (!email) errors.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Invalid email format"
    if (!password) errors.password = "Password is required"
    else if (password.length < 6) errors.password = "Must be at least 6 characters"
    const inferredRole = inferRoleFromEmail(email)
    if (!selectedRole && !inferredRole) errors.role = "Select your role"
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!validate()) return
    setLoading(true)
    try {
      await login(email, password, selectedRole || inferRoleFromEmail(email))
    } catch (err: any) {
      setError(err.response?.data?.error || "Invalid credentials")
    } finally {
      setLoading(false)
    }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!forgotEmail) return
    try {
      await api.post("/auth/forgot-password", { email: forgotEmail })
      setForgotSent(true)
    } catch {
      setForgotSent(true)
    }
  }

  if (showForgot) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted px-4">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="w-14 h-14 rounded-2xl bg-primary shadow-lg shadow-primary/25 flex items-center justify-center">
                <Truck className="h-7 w-7 text-white" />
              </div>
            </div>
            <h1 className="text-xl font-semibold">Reset Password</h1>
            <p className="text-sm text-muted-foreground mt-1">Enter your email to receive a reset link</p>
          </div>
          {forgotSent ? (
            <div className="text-center space-y-4">
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 text-sm text-emerald-700 dark:text-emerald-400">
                If the email exists, a reset link has been sent.
              </div>
              <Button variant="outline" className="w-full" onClick={() => { setShowForgot(false); setForgotSent(false) }}>
                Back to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleForgot} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="forgotEmail">Email Address</Label>
                <Input id="forgotEmail" type="email" placeholder="john@company.com" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full">Send Reset Link</Button>
              <Button type="button" variant="ghost" className="w-full text-muted-foreground" onClick={() => setShowForgot(false)}>
                Back to Login
              </Button>
            </form>
          )}
        </div>
      </div>
    )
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
            Centralized platform for managing your complete transport operations lifecycle — from vehicle registration and driver management to dispatching, maintenance, and analytics.
          </p>
          <div className="mt-10 space-y-4">
            <p className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">SUPPORTED ROLES</p>
            {roles.map(r => (
              <div key={r.value} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-sidebar-foreground/90">{r.label}</p>
                  <p className="text-xs text-sidebar-foreground/50">{r.desc}</p>
                </div>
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
            <h2 className="text-lg font-semibold">Welcome back</h2>
            <p className="text-sm text-muted-foreground">Sign in to your account to continue</p>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-3 text-sm text-destructive flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="john@company.com" value={email} onChange={e => { setEmail(e.target.value); setFieldErrors(f => ({ ...f, email: "" })) }} className={`h-10 ${fieldErrors.email ? "border-destructive ring-destructive/20" : ""}`} />
              {fieldErrors.email && <p className="text-xs text-destructive">{fieldErrors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={e => { setPassword(e.target.value); setFieldErrors(f => ({ ...f, password: "" })) }} className={`h-10 pr-10 ${fieldErrors.password ? "border-destructive ring-destructive/20" : ""}`} />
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
                    <span className="block text-xs font-semibold">{r.label}</span>
                    <span className="block text-[10px] opacity-60 mt-0.5">{r.desc}</span>
                  </button>
                ))}
              </div>
              {fieldErrors.role && <p className="text-xs text-destructive">{fieldErrors.role}</p>}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer select-none">
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded border-border accent-primary w-4 h-4" />
                Remember me
              </label>
              <button type="button" onClick={() => setShowForgot(true)} className="text-sm text-primary hover:underline font-medium">
                Forgot password?
              </button>
            </div>

            <Button type="submit" className="w-full h-10" disabled={loading}>
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Signing in...</> : "Sign In"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary hover:underline font-medium inline-flex items-center gap-1">
              Create one <ArrowRight className="h-3 w-3" />
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
