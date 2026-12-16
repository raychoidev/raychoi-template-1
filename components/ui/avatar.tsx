import { cn } from "@/lib/utils"

type AvatarProps = { src: string | null; name: string; size?: "sm" | "md"; className?: string }

/** 이미지가 없거나 깨지면 이름 첫 글자를 보여준다. 외부 이미지라 next/image 최적화는 쓰지 않는다. */
export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  const sizeClass = size === "sm" ? "size-6 text-xs" : "size-9 text-sm"
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-medium text-muted-foreground",
        sizeClass,
        className,
      )}
    >
      {name.slice(0, 1).toUpperCase()}
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover" />
      ) : null}
    </span>
  )
}
