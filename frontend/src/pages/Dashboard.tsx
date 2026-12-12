import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"
import { Download, Workflow as WorkflowIcon, Layers, ArrowUpRight, Compass, Sparkles } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import api from "../lib/api"
import WorkflowCard from "../components/WorkflowCard"
import LogoMark from "../components/LogoMark"
import { Button } from "@/components/ui/button"

interface Workflow {
  id: number
  title: string
  description: string
  category: string
  tags: string
  downloadCount: number
  author: string
  createdAt: string
}

export default function Dashboard() {
  const { isAuthenticated, username, isDeveloper } = useAuth()
  const navigate = useNavigate()

  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login")
      return
    }
    api
      .get("/workflows")
      .then((res) => setWorkflows(res.data))
      .catch((err) => console.error("Error fetching workflows:", err))
      .finally(() => setLoading(false))
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) return null

  const totalDownloads = workflows.reduce((sum, w) => sum + (w.downloadCount || 0), 0)
  const categories = Array.from(new Set(workflows.map((w) => w.category)))
  const popular = [...workflows].sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0)).slice(0, 3)
  const latest = [...workflows].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4)

  const stats = [
    { label: "workflows available", value: workflows.length, icon: WorkflowIcon },
    { label: "total downloads", value: totalDownloads, icon: Download },
    { label: "categories", value: categories.length, icon: Layers },
  ]

  return (
    <div className="container mx-auto px-4 py-10 max-w-7xl min-h-[calc(100vh-80px)]">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative"
      >
        <div className="absolute inset-0 -z-10 dot-grid opacity-40 pointer-events-none rounded-3xl" />

        {/* Hero header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground mb-3">
              <span className="text-[hsl(79,60%,35%)]">~/</span>dashboard
            </p>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
              welcome back,{" "}
              <span className="text-[hsl(79,50%,30%)]">{username}</span>
            </h1>
            <p className="mt-3 text-muted-foreground font-medium max-w-xl leading-relaxed">
              {isDeveloper
                ? "Your publishing console — track your workflows and keep building for the community."
                : "Your workspace — discover, download, and run automations that fit your stack."}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 rounded border text-[10px] uppercase tracking-wider font-bold inline-flex items-center gap-2 ${
              isDeveloper
                ? "bg-[hsl(79,90%,55%)]/90 text-[#0C100A] border-[hsl(79,90%,55%)]"
                : "bg-card text-muted-foreground border-border"
            }`}>
              <LogoMark className="w-3.5 h-3.5" />
              {isDeveloper ? "developer" : "user"}
            </span>
            <Button asChild variant="outline" className="font-mono">
              <Link to="/explore">
                <Compass className="w-4 h-4 mr-2" /> explore marketplace
              </Link>
            </Button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {stats.map(({ label, value, icon: Icon }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + idx * 0.08 }}
              className="bg-card border-2 border-foreground shadow-[4px_4px_0_0_var(--foreground)] rounded-2xl p-5 flex items-center gap-4"
            >
              <span className="w-12 h-12 shrink-0 rounded-xl bg-ink border-2 border-foreground flex items-center justify-center">
                <Icon className="w-6 h-6 text-[hsl(79,90%,55%)]" />
              </span>
              <div>
                <p className="text-3xl font-extrabold tracking-tight text-foreground leading-none">{value}</p>
                <p className="mt-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Popular workflows */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="mb-12"
        >
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground">most downloaded</h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
                // community favorites
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 font-mono text-sm text-[hsl(79,60%,35%)] hover:text-foreground transition-colors"
            >
              view all <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-64 bg-ink/5 border-2 border-border rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : popular.length === 0 ? (
            <div className="bg-card border-2 border-foreground shadow-[4px_4px_0_0_var(--foreground)] rounded-2xl p-10 text-center">
              <p className="text-muted-foreground font-medium">No workflows in the marketplace yet.</p>
              {isDeveloper && (
                <Button asChild className="btn-volt mt-5 px-6 py-3">
                  <Link to="/upload">$ publish the first one</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {popular.map((w) => (
                <WorkflowCard
                  key={w.id}
                  id={w.id}
                  title={w.title}
                  description={w.description}
                  category={w.category}
                  tags={w.tags}
                  downloadCount={w.downloadCount}
                  author={w.author}
                />
              ))}
            </div>
          )}
        </motion.section>

        {/* Latest workflows */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        >
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground">freshly published</h2>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-1">
                // latest additions
              </p>
            </div>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-56 bg-ink/5 border-2 border-border rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : latest.length === 0 ? (
            <p className="text-muted-foreground font-medium">Nothing here yet — check back soon.</p>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {latest.map((w) => (
                <WorkflowCard
                  key={w.id}
                  id={w.id}
                  title={w.title}
                  description={w.description}
                  category={w.category}
                  tags={w.tags}
                  downloadCount={w.downloadCount}
                  author={w.author}
                />
              ))}
            </div>
          )}

          {/* Quick actions */}
          <div className="mt-12 bg-card border-2 border-foreground shadow-[4px_4px_0_0_var(--foreground)] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="w-10 h-10 shrink-0 rounded-lg bg-ink border-2 border-foreground flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[hsl(79,90%,55%)]" />
              </span>
              <div>
                <p className="font-extrabold tracking-tight text-foreground">
                  {isDeveloper ? "Add another automation to the marketplace" : "Find your next automation"}
                </p>
                <p className="text-sm text-muted-foreground font-medium">
                  {isDeveloper
                    ? "Publish a workflow and share it with the community."
                    : "Browse the full catalog and download what you need."}
                </p>
              </div>
            </div>
            {isDeveloper ? (
              <Button asChild className="btn-volt px-6 py-3 shrink-0">
                <Link to="/upload">$ new workflow</Link>
              </Button>
            ) : (
              <Button asChild className="btn-volt px-6 py-3 shrink-0">
                <Link to="/explore">$ browse workflows</Link>
              </Button>
            )}
          </div>
        </motion.section>
      </motion.div>
    </div>
  )
}