import { useEffect, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { AlertCircle, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "../context/AuthContext"
import LogoMark from "../components/LogoMark"

export default function OAuthCallback() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState("")
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return
    handled.current = true

    const params = new URLSearchParams(window.location.hash.replace(/^#/, ""))
    const token = params.get("token")
    const username = params.get("username")
    const role = params.get("role") ?? "USER"

    if (!token || !username) {
      setError("Google sign-in didn't return a session. Please try again.")
      return
    }

    login(token, username, role, true)
    toast.success(`Welcome, ${username}`)
    navigate(role === "DEVELOPER" ? "/upload" : "/dashboard", { replace: true })
  }, [login, navigate])

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-3xl border-2 border-foreground bg-card p-8 text-center shadow-[8px_8px_0_0_var(--foreground)]">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-foreground bg-ink shadow-[3px_3px_0_0_var(--primary)]">
          <LogoMark className="h-6 w-6 text-[hsl(79,90%,55%)]" />
        </span>

        {error ? (
          <>
            <h1 className="mt-5 text-xl font-extrabold tracking-tight">Sign-in failed</h1>
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-left text-sm font-medium text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </div>
            <Link
              to="/login"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border-2 border-foreground bg-primary px-4 text-sm font-bold text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)]"
            >
              back to sign in
            </Link>
          </>
        ) : (
          <>
            <h1 className="mt-5 text-xl font-extrabold tracking-tight">Signing you in…</h1>
            <p className="mt-2 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> verifying google account
            </p>
          </>
        )}
      </div>
    </div>
  )
}
