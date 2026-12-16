import type { Metadata, Viewport } from "next"
import { Toaster } from "sonner"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { ThemeProvider } from "@/components/layout/theme-provider"
import { getViewer } from "@/lib/auth/session"
import { siteDescription, siteName, siteUrl } from "@/lib/site"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s — ${siteName}` },
  description: siteDescription,
  openGraph: { siteName, type: "website", locale: "ko_KR" },
}

export const viewport: Viewport = { viewportFit: "cover" }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer()

  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans">
        <ThemeProvider>
          <SiteHeader viewer={viewer} />
          <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
          <SiteFooter />
          <Toaster position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  )
}
