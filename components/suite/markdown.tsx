"use client"

import ReactMarkdown from "react-markdown"
import { cn } from "@/lib/utils"

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div
      className={cn(
        "prose prose-sm max-w-none dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-h3:mt-5 prose-h3:mb-2 prose-p:leading-relaxed prose-li:my-0.5 prose-strong:text-foreground",
        className,
      )}
    >
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  )
}
