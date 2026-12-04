import type { Metadata, Viewport } from "next"
import "@fontsource-variable/inter"
import "@fontsource-variable/fraunces"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { SUITE } from "@/lib/suite/modules"

export const metadata: Metadata = {
  title: { default: SUITE.name, template: `%s | ${SUITE.name}` },
  description: `${SUITE.tagline} ${SUITE.creditLong}.`,
  icons: { icon: "/favicon.svg" },
}

export const viewport: Viewport = { themeColor: "#121830" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans">
        <TooltipProvider>
          {children}
          <Toaster />
          <Sonner richColors position="top-right" />
        </TooltipProvider>
      </body>
    </html>
  )
}
