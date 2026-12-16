"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

/** 사이트 테마(라이트/다크)를 따라가는 토스트. */
export function Toaster() {
  const { resolvedTheme } = useTheme()
  return <Sonner position="top-center" theme={resolvedTheme === "dark" ? "dark" : "light"} />
}
