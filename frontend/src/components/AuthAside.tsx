import type { ReactNode } from "react"
import { Check, ShieldCheck } from "lucide-react"
import LogoMark from "./LogoMark"
import NodeCanvas from "./NodeCanvas"

interface AuthAsideProps {
  title: ReactNode
  description: string
  bullets: string[]
}

export default function AuthAside({ title, description, bullets }: AuthAsideProps) {
  return (
    <aside className="relative hidden overflow-hidden rounded-3xl border-2 border-foreground bg-ink p-8 text-ink-fore shadow-[8px_8px_0_0_var(--primary)] lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute inset-0 dot-grid-ink opacity-40" />
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[hsl(79,90%,55%)]/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[hsl(79,90%,55%)] bg-ink shadow-[3px_3px_0_0_hsl(79,90%,55%)]">
            <LogoMark className="h-5 w-5 text-[hsl(79,90%,55%)]" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            Flow<span className="text-[hsl(79,90%,55%)]">Hub</span>
          </span>
        </div>

        <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
          <span className="ping-dot" /> live · supabase
        </span>

        <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight xl:text-5xl">
          {title}
        </h1>

        <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
          {description}
        </p>

        <ul className="mt-8 space-y-3">
          {bullets.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-sm text-ink-fore/90">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[hsl(79,90%,55%)]/15">
                <Check className="h-3 w-3 text-[hsl(79,90%,55%)]" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mt-10">
        <NodeCanvas theme="ink" className="h-40 w-full" />
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
          <span>trigger → transform → action</span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" /> jwt secured
          </span>
        </div>
      </div>
    </aside>
  )
}
