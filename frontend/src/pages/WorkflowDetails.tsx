import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { useParams, Link } from "react-router-dom"
import { Download, Copy, Share2, ArrowLeft, Tag, Braces, Loader2, Rocket, CheckCircle2, CopyCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import api from "../lib/api"

interface WorkflowDetail {
  id: number
  title: string
  description: string
  category?: string
  tags?: string
  downloadCount?: number
  author?: string
  filename?: string
  createdAt?: string
}

export default function WorkflowDetails() {
  const { id } = useParams()
  const [workflow, setWorkflow] = useState<WorkflowDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isDeploying, setIsDeploying] = useState(false)
  const [deployResult, setDeployResult] = useState<{ webhookUrl?: string; warning?: string } | null>(null)
  const [copiedUrl, setCopiedUrl] = useState(false)

  useEffect(() => {
    if (!id) return
    api.get(`/workflows/${id}`)
      .then((res) => setWorkflow(res.data))
      .catch((err) => {
        console.error("Error fetching workflow:", err)
        toast.error("Failed to load workflow. Is the backend running?")
      })
      .finally(() => setIsLoading(false))
  }, [id])

  const handleCopy = () => {
    if (!workflow) return
    navigator.clipboard.writeText(workflow.description || "")
    toast.success("Copied to clipboard")
  }

  const handleDownload = async () => {
    if (!id) return
    setIsDownloading(true)
    try {
      const res = await api.get(`/workflows/download/${id}`, { responseType: "blob" })
      const url = window.URL.createObjectURL(res.data)
      const a = document.createElement("a")
      a.href = url
      a.download = `${workflow?.title ?? "workflow"}.json`.replace(/\s+/g, "_").toLowerCase()
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      toast.success("Workflow downloaded — import it into n8n and run it!")
    } catch (err) {
      console.error("Error downloading workflow:", err)
      toast.error("Download failed. Is the backend running?")
    } finally {
      setIsDownloading(false)
    }
  }

  const handleDeploy = async () => {
    if (!id) return
    setIsDeploying(true)
    setDeployResult(null)
    try {
      const res = await api.post(`/workflows/${id}/deploy`)
      const n8n = res.data.n8nResponse || {}
      setDeployResult({
        webhookUrl: n8n.webhookUrl,
        warning: n8n.warning
      })
      toast.success("Deployed to n8n!")
      if (n8n.warning) toast.warning(n8n.warning)
    } catch (err: any) {
      console.error("Error deploying workflow:", err)
      let message = err.response?.data?.message || "Deployment failed. Is n8n running?"
      if (message.startsWith("{")) {
        try { message = JSON.parse(message).message } catch (e) {}
      }
      toast.error(message)
    } finally {
      setIsDeploying(false)
    }
  }

  const handleCopyWebhook = () => {
    if (!deployResult?.webhookUrl) return
    navigator.clipboard.writeText(deployResult.webhookUrl)
    setCopiedUrl(true)
    setTimeout(() => setCopiedUrl(false), 2000)
    toast.success("Webhook URL copied")
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[hsl(79,60%,35%)]" />
      </div>
    )
  }

  if (!workflow) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <p className="font-mono text-muted-foreground">// workflow not found</p>
        <Link to="/explore" className="inline-flex items-center gap-2 font-mono text-sm text-[hsl(79,60%,35%)] hover:underline mt-4">
          cd ../explore
        </Link>
      </div>
    )
  }

  const tags = workflow.tags ? workflow.tags.split(",").map((t: string) => t.trim()) : []
  const author = workflow.author || "unknown"

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      <Link to="/explore" className="inline-flex items-center gap-2 font-mono text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> cd ../explore
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <p className="eyebrow text-muted-foreground mb-3">// workflow_{id}.json</p>
            <h1 className="text-4xl font-extrabold tracking-tight mb-4">
              {workflow.title}
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">{workflow.description}</p>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            {tags.map((tag: string, idx: number) => (
              <span key={idx} className="inline-flex items-center gap-1.5 font-mono text-xs bg-card border-2 border-border px-3 py-1.5 rounded-lg text-foreground">
                <Tag className="w-3 h-3 opacity-60" />
                {tag}
              </span>
            ))}
          </div>

          <div className="relative mt-8 paper-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/50">
              <span className="flex items-center gap-2 font-mono text-xs font-semibold text-foreground uppercase tracking-wider">
                <Braces className="w-4 h-4 text-[hsl(79,60%,35%)]" /> workflow definition
              </span>
              <Button
                size="icon"
                variant="ghost"
                className="hover:bg-ink hover:text-[hsl(79,90%,55%)]"
                onClick={handleCopy}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <pre className="p-6 text-[13px] leading-relaxed font-mono text-foreground bg-ink text-emerald-300 overflow-x-auto max-h-96 overflow-y-auto">
              <code>{JSON.stringify(workflow, null, 2)}</code>
            </pre>
          </div>
        </div>

        {/* Right Column: Actions & Meta */}
        <div className="space-y-6">
          <div className="paper-card p-6 border-2 border-foreground shadow-[6px_6px_0_0_var(--foreground)]">
            <div className="space-y-4 pt-2">
              <Button onClick={handleDownload} disabled={isDownloading} className="btn-volt w-full h-12 text-base rounded-xl">
                {isDownloading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Download className="w-5 h-5 mr-2" />}
                {isDownloading ? "fetching…" : "$ download .json"}
              </Button>
              <Button onClick={handleDeploy} disabled={isDeploying} variant="outline" className="w-full h-12 text-base rounded-xl border-2 border-[hsl(79,60%,35%)] bg-card font-mono hover:bg-[hsl(79,90%,55%)] hover:text-[#0C100A]">
                {isDeploying ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Rocket className="w-5 h-5 mr-2" />}
                {isDeploying ? "deploying…" : "$ deploy to n8n"}
              </Button>

              {deployResult?.webhookUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-ink rounded-xl p-4 border-2 border-[hsl(79,90%,55%)]/40"
                >
                  <div className="flex items-center gap-2 text-[hsl(79,90%,55%)] font-mono text-[10px] uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" /> webhook live
                  </div>
                  <code className="text-emerald-300 font-mono text-xs break-all">{deployResult.webhookUrl}</code>
                  <Button size="sm" variant="ghost" onClick={handleCopyWebhook} className="mt-2 font-mono text-[11px] text-ink-muted hover:text-[hsl(79,90%,55%)] p-0 h-auto">
                    {copiedUrl ? <CopyCheck className="w-3 h-3 mr-1.5" /> : <Copy className="w-3 h-3 mr-1.5" />}
                    {copiedUrl ? "copied" : "$ copy url"}
                  </Button>
                </motion.div>
              )}

              {deployResult?.warning && !deployResult.webhookUrl && (
                <p className="text-xs font-medium text-destructive bg-destructive/10 border border-destructive/30 rounded-lg p-3">
                  {deployResult.warning}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={handleCopy} className="w-full border-2 border-border bg-card font-mono hover:bg-muted">
                  <Copy className="w-4 h-4 mr-2" /> copy
                </Button>
                <Button variant="outline" onClick={() => navigator.clipboard.writeText(window.location.href)} className="w-full border-2 border-border bg-card font-mono hover:bg-muted">
                  <Share2 className="w-4 h-4 mr-2" /> share
                </Button>
              </div>
            </div>
          </div>

          <div className="paper-card">
            <div className="px-6 py-4 border-b border-border bg-muted/50">
              <p className="eyebrow text-muted-foreground">// about this workflow</p>
            </div>
            <div className="px-6 py-5 space-y-4 text-sm font-medium">
              <div className="flex justify-between pb-3 border-b border-dashed border-border">
                <span className="text-muted-foreground font-mono text-xs uppercase tracking-wider">author</span>
                <span className="font-semibold text-[hsl(79,50%,30%)] font-mono">@{author}</span>
              </div>
              <div className="flex justify-between pb-3 border-b border-dashed border-border">
                <span className="text-muted-foreground font-mono text-xs uppercase tracking-wider">downloads</span>
                <span className="font-bold">{workflow.downloadCount ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground font-mono text-xs uppercase tracking-wider">category</span>
                <span className="font-bold font-mono">{workflow.category || "—"}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}