"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight, Clock, Lock, ShieldCheck, Sparkles } from "lucide-react"
import { MODULES, SUITE } from "@/lib/suite/modules"
import { signIn, signOut, useHydrated, useSuite } from "@/lib/suite/store"
import { Brand, BrandMark } from "@/components/suite/brand"
import { ModuleIcon } from "@/components/suite/module-icon"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const LOGIN_USER = process.env.NEXT_PUBLIC_SUITE_USER || "kamran"
const LOGIN_PASS = process.env.NEXT_PUBLIC_SUITE_PASSWORD || "kamran"

function Orbit() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[440px]">
      <div className="absolute inset-[14%] rounded-full border border-white/10" />
      <div className="absolute inset-[30%] rounded-full border border-dashed border-gold/25" />
      <div className="absolute inset-0 animate-[spin_90s_linear_infinite]">
        {MODULES.map((m, i) => {
          const a = (i / MODULES.length) * Math.PI * 2 - Math.PI / 2
          const x = 50 + 43 * Math.cos(a)
          const y = 50 + 43 * Math.sin(a)
          return (
            <div key={m.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              <div className="animate-[spin_90s_linear_infinite_reverse]">
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className="grid h-12 w-12 place-items-center rounded-2xl ring-1 ring-white/15 backdrop-blur"
                    style={{ background: `linear-gradient(140deg, hsl(${m.hue} 70% 45% / .55), hsl(${m.hue} 70% 25% / .35))` }}
                  >
                    <ModuleIcon name={m.icon} className="h-5 w-5 text-white" />
                  </div>
                  <span className="whitespace-nowrap rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-medium text-white/80">
                    {m.order}. {m.short}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="absolute inset-[36%] grid place-items-center rounded-full bg-gradient-to-br from-white/10 to-white/0 ring-1 ring-white/15">
        <BrandMark className="h-14 w-14 drop-shadow-[0_0_24px_rgba(214,158,46,.45)]" />
      </div>
    </div>
  )
}

export default function Home() {
  const router = useRouter()
  const hydrated = useHydrated()
  const { participant } = useSuite()
  const [form, setForm] = useState({ username: "", password: "", name: "", organisation: "", role: "", email: "", cohort: "" })
  const [error, setError] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (form.username.trim().toLowerCase() !== LOGIN_USER.toLowerCase() || form.password !== LOGIN_PASS)
      return setError("Username or password is not right. Ask your facilitator.")
    if (!form.name.trim() || !form.organisation.trim()) return setError("Please enter your name and organisation.")
    signIn({ name: form.name.trim(), organisation: form.organisation.trim(), role: form.role.trim(), email: form.email.trim(), cohort: form.cohort.trim() })
    router.push("/dashboard")
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("")
    setForm({ ...form, [k]: e.target.value })
  }

  const totalMin = MODULES.reduce((a, m) => a + m.minutes, 0)

  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(60%_60%_at_80%_20%,hsl(226_76%_40%/.45),transparent),radial-gradient(40%_50%_at_10%_90%,hsl(41_78%_52%/.18),transparent)]" />
        <div className="pointer-events-none absolute inset-0 grain opacity-40" />
        <div className="relative mx-auto max-w-[1300px] px-5 pb-16 pt-6 sm:px-8">
          <div className="flex items-center justify-between">
            <Brand href="/" light />
            <div className="hidden items-center gap-2 text-xs text-white/60 sm:flex">
              <ShieldCheck className="h-4 w-4 text-gold" /> Your work stays in your browser
            </div>
          </div>

          <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs text-gold ring-1 ring-gold/30">
                <Sparkles className="h-3.5 w-3.5" /> Eight simulations · one strategic picture
              </div>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                Think like a strategist.
                <span className="block bg-gradient-to-r from-gold via-amber-200 to-white bg-clip-text text-transparent">Decide like a board.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70">
                Move from purpose to environment, capability, position and choice, then test your strategy under shock. Every result feeds one live dashboard and one
                board-ready PDF.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
                <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-gold" /> About {Math.round(totalMin / 60)} hours in total</span>
                <span>AI analysis in every module</span>
                <span>Works on any device</span>
              </div>
            </div>
            <div className="hidden lg:block">
              <Orbit />
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto -mt-8 grid max-w-[1300px] gap-8 px-5 pb-20 sm:px-8 lg:grid-cols-[420px_1fr]">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-elevated">
            {hydrated && participant ? (
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Welcome back</div>
                <div className="mt-1 font-display text-2xl font-semibold">{participant.name}</div>
                <div className="text-sm text-muted-foreground">{participant.organisation}</div>
                <Link href="/dashboard" className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground transition hover:brightness-110">
                  Open my dashboard <ArrowRight className="h-4 w-4" />
                </Link>
                <button onClick={() => signOut(false)} className="mt-3 w-full text-center text-sm text-muted-foreground underline-offset-4 hover:underline">
                  Not you? Sign in as someone else
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <div>
                  <div className="font-display text-2xl font-semibold">Enter the suite</div>
                  <p className="mt-1 text-sm text-muted-foreground">Your name and organisation appear on your reports.</p>
                </div>
                <div className="grid gap-3">
                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-muted/40 p-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="username" className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Username *</Label>
                      <Input id="username" value={form.username} onChange={set("username")} placeholder="Username" autoComplete="username" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="password" className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Password *</Label>
                      <Input id="password" type="password" value={form.password} onChange={set("password")} placeholder="Password" autoComplete="current-password" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Full name *</Label>
                    <Input id="name" value={form.name} onChange={set("name")} placeholder="e.g. Ayesha Khan" autoComplete="name" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="org">Organisation *</Label>
                    <Input id="org" value={form.organisation} onChange={set("organisation")} placeholder="Company or institution" autoComplete="organization" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="role">Role</Label>
                      <Input id="role" value={form.role} onChange={set("role")} placeholder="e.g. Director" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cohort">Cohort</Label>
                      <Input id="cohort" value={form.cohort} onChange={set("cohort")} placeholder="e.g. EMBA-26" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={form.email} onChange={set("email")} placeholder="Optional" autoComplete="email" />
                  </div>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground transition hover:brightness-110">
                  Start the journey <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-center text-xs text-muted-foreground">{SUITE.creditLong}</p>
              </form>
            )}
          </div>
        </div>

        <div className="pt-2 lg:pt-16">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">The journey</div>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">Eight questions every strategy must answer</h2>
          <ol className="mt-8 space-y-3">
            {MODULES.map((m) => (
              <li key={m.id} className="group grid grid-cols-[auto_1fr] gap-4 rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-card">
                <div
                  className="grid h-12 w-12 place-items-center rounded-xl text-white"
                  style={{ background: `linear-gradient(140deg, hsl(${m.hue} 70% 45%), hsl(${m.hue} 70% 28%))` }}
                >
                  <ModuleIcon name={m.icon} className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      {m.order} · {m.stage}
                    </span>
                    <span className="text-[11px] text-muted-foreground">~{m.minutes} min</span>
                  </div>
                  <div className="mt-0.5 font-display text-lg font-semibold">{m.title}</div>
                  <p className="mt-1 text-sm italic text-foreground/80">“{m.question}”</p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{m.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  )
}
