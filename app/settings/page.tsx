import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProfileForm } from "@/features/profiles/components/profile-form"
import { getProfileByHandle } from "@/features/profiles/queries"
import { requireViewerForPage } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "설정" }

export default async function SettingsPage() {
  const viewer = await requireViewerForPage("/settings")
  const profile = await getProfileByHandle(viewer.handle)
  if (!profile) notFound()

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-xl font-semibold">프로필 설정</h1>
      <ProfileForm initial={{ handle: profile.handle, displayName: profile.displayName, bio: profile.bio }} />
    </div>
  )
}
