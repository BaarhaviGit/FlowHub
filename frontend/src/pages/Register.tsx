import { useState, type FormEvent } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"
import {
  AlertCircle,
  ArrowRight,
  Check,
  Code2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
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
import api from "../lib/api"

type Role = "USER" | "DEVELOPER"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<Role>("USER")
  const [showPassword, setShowPassword] = useState(false)
  const [capsLock, setCapsLock] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [touched, setTouched] = useState({ username: false, email: false, password: false })

  const navigate = useNavigate()

  const usernameError =
    touched.username && username.trim().length < 3
      ? "At least 3 characters."
      : touched.username && username.trim().length > 50
        ? "Max 50 characters."
        : touched.username && /\s/.test(username.trim())
          ? "No spaces allowed."
          : ""

  const emailError =
    touched.email && !EMAIL_RE.test(email.trim()) ? "Enter a valid email address." : ""

  const passwordError =
    touched.password && password.length < 6
      ? "At least 6 characters."
      : touched.password && password.length > 40
        ? "Max 40 characters."
        : ""

  const canSubmit =
    username.trim().length >= 3 &&
    username.trim().length <= 50 &&
    !/\s/.test(username.trim()) &&
    EMAIL_RE.test(email.trim()) &&
    password.length >= 6 &&
    password.length <= 40 &&
    !isLoading

  const strength = [
    password.length >= 6,
    password.length >= 10,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password) && /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  const strengthLabel = ["too short", "weak", "fair", "good", "strong"][strength]
  const strengthColor =
    strength >= 4
      ? "bg-[hsl(79,70%,42%)]"
      : strength >= 2
        ? "bg-[hsl(38,96%,56%)]"
        : "bg-destructive/70"

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ username: true, email: true, password: true })
    if (!canSubmit) return

    setError("")
    setIsLoading(true)

    try {
      await api.post("/auth/register", {
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      })
      toast.success("Account created — sign in to continue")
      navigate("/login?registered=1")
    } catch (err: any) {
      const data = err.response?.data
      const message = typeof data === "string" ? data : data?.message
      if (message) {
        setError(message)
      } else if (err.response) {
        setError("Registration failed. Try a different username or email.")
      } else {
        setError("Can't reach the server. Check your connection and try again.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center px-4 py-8 sm:py-12">
      <div className="grid w-full gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
        <AuthAside
          title={
            <>
              Build it once.
              <br />
              <span className="serif-accent text-[hsl(79,90%,60%)]">Share it</span> forever.
            </>
          }
          description="Join FlowHub to publish your n8n automations, fork what the community ships, and deploy in one click."
          bullets={[
            "Publish to a searchable marketplace",
            "Fork and remix production workflows",
            "Deploy straight to your own n8n",
          ]}
        />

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

            <div className="relative rounded-3xl border-2 border-foreground bg-card p-6 shadow-[8px_8px_0_0_var(--foreground)] sm:p-8">
              <div className="mb-6">
                <p className="eyebrow text-[hsl(79,60%,30%)]">// new account</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Create your FlowHub account</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Pick a role, then set your credentials.
                </p>
              </div>

              <form onSubmit={handleRegister} noValidate>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      i am a…
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole("USER")}
                        aria-pressed={role === "USER"}
                        className={`relative rounded-xl border-2 p-3 text-left transition-all ${
                          role === "USER"
                            ? "border-[hsl(79,60%,35%)] bg-[hsl(79,90%,55%)]/15 shadow-[3px_3px_0_0_var(--foreground)]"
                            : "border-border bg-card hover:border-foreground/40"
                        }`}
                      >
                        <User className="h-4 w-4 text-[hsl(79,55%,32%)]" />
                        <span className="mt-2 block text-sm font-bold tracking-tight">User</span>
                        <span className="mt-0.5 block text-[11px] font-medium leading-snug text-muted-foreground">
                          browse & deploy
                        </span>
                        {role === "USER" && (
                          <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(79,70%,40%)]">
                            <Check className="h-2.5 w-2.5 text-white" />
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole("DEVELOPER")}
                        aria-pressed={role === "DEVELOPER"}
                        className={`relative rounded-xl border-2 p-3 text-left transition-all ${
                          role === "DEVELOPER"
                            ? "border-[hsl(79,60%,35%)] bg-[hsl(79,90%,55%)]/15 shadow-[3px_3px_0_0_var(--foreground)]"
                            : "border-border bg-card hover:border-foreground/40"
                        }`}
                      >
                        <Code2 className="h-4 w-4 text-[hsl(79,55%,32%)]" />
                        <span className="mt-2 block text-sm font-bold tracking-tight">Developer</span>
                        <span className="mt-0.5 block text-[11px] font-medium leading-snug text-muted-foreground">
                          upload & publish
                        </span>
                        {role === "DEVELOPER" && (
                          <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(79,70%,40%)]">
                            <Check className="h-2.5 w-2.5 text-white" />
                          </span>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="username" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      username
                    </Label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="username"
                        type="text"
                        placeholder="johndoe"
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
                    <Label htmlFor="email" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      email
                    </Label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        aria-invalid={!!emailError}
                        aria-describedby={emailError ? "email-error" : undefined}
                        className={`h-11 border-2 bg-card pl-9 text-sm font-medium focus-visible:ring-2 focus-visible:ring-[hsl(79,80%,50%)] focus-visible:ring-offset-0 ${
                          emailError ? "border-destructive/70" : "border-border"
                        }`}
                        required
                      />
                    </div>
                    <AnimatePresence>
                      {emailError && (
                        <motion.p
                          id="email-error"
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="font-mono text-[11px] text-destructive"
                        >
                          {emailError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      password
                    </Label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="min. 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={() => {
                          setTouched((t) => ({ ...t, password: true }))
                          setCapsLock(false)
                        }}
                        onKeyDown={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                        onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                        autoComplete="new-password"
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

                    {password.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <div className="flex gap-1.5">
                          {[0, 1, 2, 3].map((i) => (
                            <span
                              key={i}
                              className={`h-1 flex-1 rounded-full transition-colors ${
                                i < strength ? strengthColor : "bg-border"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          strength: <span className="text-foreground">{strengthLabel}</span>
                        </p>
                      </div>
                    )}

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
                  </AnimatePresence>

                  <Button
                    type="submit"
                    disabled={!canSubmit}
                    className="btn-volt h-11 w-full text-sm disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> creating account…
                      </>
                    ) : (
                      <>
                        <Terminal className="h-4 w-4" /> $ create account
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
            </div>

            <p className="mt-5 text-center text-sm font-medium text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-[hsl(79,60%,30%)] hover:underline">
                sign in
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
