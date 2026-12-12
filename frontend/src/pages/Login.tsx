import { useEffect, useState, type FormEvent } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Terminal,
  User,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import AuthAside from "../components/AuthAside"
import GoogleAuthButton from "../components/GoogleAuthButton"
import LogoMark from "../components/LogoMark"
import { useAuth } from "../context/AuthContext"
import api from "../lib/api"

const PROOF_POINTS = [
  "1-click deploy to your own n8n",
  "Fork and remix community workflows",
  "Publish as a developer, discover as a user",
]
export default function Login() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [touched, setTouched] = useState({ username: false, password: false })

  const { login, isAuthenticated, role: authRole } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const expired = searchParams.get("expired") === "1"
  const registered = searchParams.get("registered") === "1"
  const oauthError = searchParams.get("oauthError")

  useEffect(() => {
    if (isAuthenticated) {
      navigate(authRole === "DEVELOPER" ? "/upload" : "/dashboard", { replace: true })
    }
  }, [isAuthenticated, authRole, navigate])

  useEffect(() => {
    if (!oauthError) return
    const messages: Record<string, string> = {
      email: "Google didn't share an email address. Try another Google account.",
      denied: "Google sign-in was cancelled.",
      server: "Google sign-in failed. Please try again.",
    }
    setError(messages[oauthError] ?? "Google sign-in failed. Please try again.")
  }, [oauthError])

  const usernameError = touched.username && !username.trim() ? "Enter your username." : ""
  const passwordError = touched.password && !password ? "Enter your password." : ""
  const canSubmit = username.trim().length > 0 && password.length > 0 && !isLoading

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ username: true, password: true })
    if (!username.trim() || !password) return

    setError("")
    setNotice("")
    setIsLoading(true)

    try {
      const { data } = await api.post("/auth/login", {
        username: username.trim(),
        password,
      })
      const canonicalName = data.username || username.trim()
      login(data.accessToken, canonicalName, data.role || "USER", remember)
      toast.success(`Welcome back, ${canonicalName}`)
      navigate(data.role === "DEVELOPER" ? "/upload" : "/dashboard", { replace: true })
    } catch (err: any) {
      const status = err.response?.status
      if (status === 401 || status === 400) {
        setError("Incorrect username or password.")
      } else if (status === 403) {
        setError("This account is not allowed to sign in.")
      } else {
        setError("Can't reach the server. Check your connection and try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12 min-h-[calc(100vh-4rem)] flex items-center">
      <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">

        <AuthAside
          title={
            <>
              Your workflows.
              <br />
              <span className="serif-accent text-[hsl(79,90%,60%)]">One click</span> away.
            </>
          }
          description="Sign in to download, fork, and deploy production-ready n8n automations — or publish your own to the marketplace."
          bullets={PROOF_POINTS}
        />

        {/* Right: form */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex w-full items-center justify-center"
        >
          <div className="w-full max-w-md">
            <div className="mb-5 flex items-center gap-3 lg:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-foreground bg-ink shadow-[2px_2px_0_0_var(--foreground)]">
                <LogoMark className="h-4 w-4 text-[hsl(79,90%,55%)]" />
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                Flow<span className="text-[hsl(79,50%,30%)]">Hub</span>
              </span>
            </div>

            <AnimatePresence>
              {registered && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 overflow-hidden"
                >
                  <div className="flex items-start gap-2 rounded-lg border border-[hsl(79,60%,40%)]/40 bg-[hsl(79,90%,55%)]/15 p-3 text-xs font-medium text-[hsl(79,50%,22%)]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" />
                    Account created. Sign in to get started.
                  </div>
                </motion.div>
              )}
              {expired && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 overflow-hidden"
                >
                  <div className="flex items-start gap-2 rounded-lg border border-[hsl(38,96%,56%)]/40 bg-[hsl(38,96%,56%)]/10 p-3 text-xs font-medium text-[hsl(30,60%,30%)]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    Your session expired. Sign in again to continue.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative rounded-3xl border-2 border-foreground bg-card p-6 shadow-[8px_8px_0_0_var(--foreground)] sm:p-8">
              <div className="mb-6">
                <p className="eyebrow text-[hsl(79,60%,30%)]">// welcome back</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Sign in to FlowHub</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Use your email or username, plus your password.
                </p>
              </div>

              <form onSubmit={handleLogin} noValidate>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="username" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      email or username
                    </Label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="username"
                        type="text"
                        placeholder="you@example.com or johndoe"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, username: true }))}
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-invalid={!!usernameError}
                        aria-describedby={usernameError ? "username-error" : undefined}
                        className={`h-11 border-2 bg-card pl-9 text-sm font-medium focus-visible:ring-2 focus-visible:ring-[hsl(79,80%,50%)] focus-visible:ring-offset-0 ${
                          usernameError ? "border-destructive/70" : "border-border"
                        }`}
                        required
                      />
                    </div>
                    <AnimatePresence>
                      {usernameError && (
                        <motion.p
                          id="username-error"
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="font-mono text-[11px] text-destructive"
                        >
                          {usernameError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        password
                      </Label>
                      <button
                        type="button"
                        onClick={() =>
                          setNotice(
                            "Password reset isn't wired up yet. Ask an admin to reset it, or create a new account."
                          )
                        }
                        className="font-mono text-[11px] text-[hsl(79,60%,30%)] hover:underline"
                      >
                        forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={() => {
                          setTouched((t) => ({ ...t, password: true }))
                          setCapsLock(false)
                        }}
                        onKeyDown={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                        onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                        autoComplete="current-password"
                        aria-invalid={!!passwordError}
                        aria-describedby={passwordError ? "password-error" : capsLock ? "caps-lock" : undefined}
                        className={`h-11 border-2 bg-card pl-9 pr-11 text-sm font-medium focus-visible:ring-2 focus-visible:ring-[hsl(79,80%,50%)] focus-visible:ring-offset-0 ${
                          passwordError ? "border-destructive/70" : "border-border"
                        }`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    <AnimatePresence>
                      {passwordError && (
                        <motion.p
                          id="password-error"
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="font-mono text-[11px] text-destructive"
                        >
                          {passwordError}
                        </motion.p>
                      )}
                      {capsLock && !passwordError && (
                        <motion.p
                          id="caps-lock"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="font-mono text-[11px] text-[hsl(38,96%,38%)]"
                        >
                          caps lock is on
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="h-4 w-4 rounded border-2 border-border accent-[hsl(79,60%,40%)]"
                      />
                      remember me
                    </label>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      24h session
                    </span>
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.div
                        role="alert"
                        aria-live="assertive"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm font-medium text-destructive">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          {error}
                        </div>
                      </motion.div>
                    )}
                    {notice && (
                      <motion.div
                        role="status"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex items-start gap-2 rounded-lg border border-[hsl(38,96%,56%)]/40 bg-[hsl(38,96%,56%)]/10 p-3 text-xs font-medium text-[hsl(30,60%,30%)]">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          {notice}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <Button
                    type="submit"
                    disabled={!canSubmit}
                    className="btn-volt h-11 w-full text-sm disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> authenticating…
                      </>
                    ) : (
                      <>
                        <Terminal className="h-4 w-4" /> $ sign in
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-border" />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">or</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <GoogleAuthButton />

              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={() => {
                    setUsername("johndoe")
                    setPassword("password123")
                    setTouched({ username: false, password: false })
                    setError("")
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-1.5 font-mono text-[11px] text-muted-foreground hover:text-foreground"
                >
                  <Sparkles className="h-3.5 w-3.5" /> use demo account
                </button>
              )}
            </div>

            <p className="mt-5 text-center text-sm font-medium text-muted-foreground">
              New to FlowHub?{" "}
              <Link to="/register" className="font-semibold text-[hsl(79,60%,30%)] hover:underline">
                create an account
              </Link>
            </p>

            <p className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> protected by jwt authentication
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
