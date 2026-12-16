import { siteName } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} {siteName}
    </footer>
  )
}
