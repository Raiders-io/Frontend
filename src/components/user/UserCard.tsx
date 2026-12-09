import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { cn } from "@/utils/lib/shadcn"
import type { CardVariant } from "@/utils/types/common"
import { PATHS } from "@/utils/router/paths"
import { getDisplayName } from "@/utils/lib/user"
import { UserAvatar } from "@/components/user/UserAvatar"
import { UserBackground } from "@/components/user/UserBackground"
import { ProfileStats } from "@/components/user/ProfileStats"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { PublicProfile } from "@/utils/types/user"
import { useTranslation } from 'react-i18next'

interface UserCardProps {
  user: PublicProfile
  variant?: CardVariant
  actions?: ReactNode
  className?: string
}

const VARIANTS = {
  default: {
    layout: "flex-col",
    card: "",
    content: "px-4 py-6",
    avatar: "size-14",
    fallback: "text-lg",
    name: "text-lg",
    handle: "text-sm",
    stats: "sm",
  },
  small: {
    layout: "flex-col",
    card: "max-w-64",
    content: "px-3 py-4",
    avatar: "size-10",
    fallback: "text-sm",
    name: "text-base",
    handle: "text-xs",
    stats: "sm",
  },
  preview: {
    layout: "flex-row",
    card: "",
    content: "px-4 py-3",
    avatar: "size-10",
    fallback: "text-sm",
    name: "text-base",
    handle: "text-xs",
    stats: "row",
  },
} as const satisfies Record<CardVariant, Record<string, string>>

const INTERACTIVE = [
  "group/card relative isolate w-full min-w-0 items-stretch gap-0 overflow-hidden py-0",
  "transition-[box-shadow,border-color] duration-200",
  "hover:border-primary/50 hover:shadow-md",
  "focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/30",
].join(" ")

const TEXT_SHADOW = "drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]"

export default function UserCard({
  user,
  variant = "default",
  actions,
  className,
}: UserCardProps) {
  const { t } = useTranslation()
  const v = VARIANTS[variant]
  const isRow = variant === "preview"
  const displayName = getDisplayName(user)
  const title = displayName || user.username

  return (
    <Card className={cn(INTERACTIVE, v.layout, v.card, className)}>
      <Link
        to={PATHS.user(user.username)}
        aria-label={t('viewProfileOfTitle', 'View profile of {{title}}', { title })}
        className="absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-none"
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <UserBackground
          user={user}
          className="absolute inset-0 size-full object-cover"
        />
      </div>

      <CardContent
        className={cn(
          "flex min-w-0 items-center gap-3",
          isRow && "flex-1",
          v.content,
        )}
      >
        <UserAvatar
          user={user}
          className={cn("shrink-0 ring-2 ring-background", v.avatar)}
          fallbackClassName={v.fallback}
        />

        <div className="m-0 flex min-w-0 flex-col justify-center p-0">
          <span
            className={cn(
              "m-0 block truncate p-0 font-bold leading-tight text-white underline-offset-4 group-hover/card:underline",
              TEXT_SHADOW,
              v.name,
            )}
          >
            {title}
          </span>
          {displayName && (
            <span
              className={cn(
                "m-0 block truncate p-0 font-medium leading-tight text-white/90",
                TEXT_SHADOW,
                v.handle,
              )}
            >{t('username', '@{{username}}', { username: user.username })}</span>
          )}
        </div>

        {actions && (
          <div className="relative z-20 ml-auto flex shrink-0 items-center gap-1">
            {actions}
          </div>
        )}
      </CardContent>

      {isRow ? (
        <div className="relative flex shrink-0 items-center pl-5">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 -right-6 -left-3 -skew-x-12 border-l bg-background/90 backdrop-blur-sm"
          />
          <ProfileStats user={user} size={v.stats} className="relative" />
        </div>
      ) : (
        <>
          <Separator />
          <ProfileStats
            user={user}
            size={v.stats}
            className="bg-background/90 backdrop-blur-sm"
          />
        </>
      )}
    </Card>
  )
}