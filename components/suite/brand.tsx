import Link from "next/link"
import { SUITE } from "@/lib/suite/modules"
import { cn } from "@/lib/utils"

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("h-9 w-9", className)} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#121830" />
      <circle cx="32" cy="32" r="18" fill="none" stroke="#d69e2e" strokeWidth="3" />
      <path d="M32 12 38 32 32 52 26 32Z" fill="#d69e2e" />
      <path d="M32 12 38 32H26Z" fill="#fff" />
    </svg>
  )
}

export function Brand({ href = "/dashboard", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-2.5">
      <BrandMark className="transition-transform group-hover:rotate-12" />
      <div className="leading-none">
        <div className={cn("font-display text-[17px] font-semibold tracking-tight", light ? "text-white" : "text-foreground")}>
          {SUITE.name}
        </div>
        <div className={cn("mt-1 text-[10px] uppercase tracking-[0.18em]", light ? "text-gold" : "text-muted-foreground")}>
          {SUITE.credit}
        </div>
      </div>
    </Link>
  )
}
