"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, LayoutDashboard, ListChecks, TrendingUp, Target, GitBranch, Crosshair, Grid3x3 } from "lucide-react";
import { getTools, type ToolKey } from "@/modules/matrix-lab/suite";
import { SectionPdfButton } from "@/components/suite/report-menu";
import { BookOpen, Upload } from "lucide-react";
import { loadCase } from "@/lib/suite/case-loaders";

const CASE_FOR: Record<ToolKey, string> = { SWOT: "swot", IFE: "ife", EFE: "efe", CPM: "cpm", BCG: "bcg", SPACE: "space", QSPM: "qspm" };
import { cn } from "@/lib/utils";

const BASE = "/sim/matrix-lab";
const navItems: { path: string; icon: any; label: string; key: ToolKey; hint: string }[] = [
  { path: "", icon: LayoutDashboard, label: "SWOT Analysis", key: "SWOT", hint: "Start here: feeds IFE, EFE and QSPM" },
  { path: "/ife", icon: ListChecks, label: "IFE Matrix", key: "IFE", hint: "Internal factor evaluation" },
  { path: "/efe", icon: TrendingUp, label: "EFE Matrix", key: "EFE", hint: "External factor evaluation" },
  { path: "/cpm", icon: Target, label: "CPM Matrix", key: "CPM", hint: "Benchmark two rivals" },
  { path: "/bcg", icon: Grid3x3, label: "BCG Matrix", key: "BCG", hint: "Portfolio of business units" },
  { path: "/space", icon: Crosshair, label: "SPACE Matrix", key: "SPACE", hint: "Strategic posture" },
  { path: "/qspm", icon: GitBranch, label: "QSPM", key: "QSPM", hint: "Choose the winning strategy" },
];

const Layout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [done, setDone] = useState<Partial<Record<ToolKey, unknown>>>({});

  useEffect(() => {
    const sync = () => setDone(getTools());
    sync();
    window.addEventListener("matrix-lab-tools", sync);
    return () => window.removeEventListener("matrix-lab-tools", sync);
  }, []);

  const count = navItems.filter((n) => done[n.key]).length;
  const active = navItems.find((n) => pathname === BASE + n.path);

  return (
    <div className="bg-background">
      <div className="lg:flex">
        <aside className="border-b bg-card lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] lg:w-72 lg:shrink-0 lg:overflow-auto lg:border-b-0 lg:border-r">
          <div className="hidden px-5 pb-2 pt-5 lg:block">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Formulation toolkit</div>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${(count / navItems.length) * 100}%` }} />
              </div>
              <span className="text-xs font-semibold tabular-nums text-muted-foreground">{count}/7</span>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:p-4">
            {navItems.map((item, i) => {
              const Icon = item.icon;
              const href = BASE + item.path;
              const isActive = pathname === href;
              return (
                <Link
                  key={item.path}
                  href={href}
                  className={cn(
                    "group flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
                    isActive ? "bg-primary text-primary-foreground shadow-card" : "hover:bg-muted",
                  )}
                >
                  <span className={cn("grid h-7 w-7 place-items-center rounded-md text-xs font-semibold", isActive ? "bg-white/15" : "bg-muted text-muted-foreground group-hover:bg-background")}>
                    {done[item.key] && !isActive ? <CheckCircle2 className="h-4 w-4 text-accent" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium leading-tight">{i + 1}. {item.label}</span>
                    <span className={cn("hidden text-[11px] lg:block", isActive ? "text-primary-foreground/70" : "text-muted-foreground")}>{item.hint}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">
            {active && (
              <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
                <Link href={`/cases/${CASE_FOR[active.key]}`} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold shadow-sm transition hover:border-primary/40 hover:bg-muted">
                  <BookOpen className="h-3.5 w-3.5 text-secondary" /> {active.label} case
                </Link>
                <button
                  onClick={() => {
                    if (!window.confirm(`Load the ${active.label} case data? It replaces what you have entered in this tool.`)) return;
                    const href = loadCase(CASE_FOR[active.key]);
                    if (href) window.location.assign(href);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
                >
                  <Upload className="h-3.5 w-3.5" /> Load case data
                </button>
                {done[active.key] ? <SectionPdfButton id="matrix-lab" section={active.key.toLowerCase()} label={`${active.label} PDF`} /> : null}
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
