import { BookCheck, Flame, Trophy } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { PublicProfile } from "@/utils/types/user"
import { cn } from "@/utils/lib/shadcn"

type StatKey = "currentStreak" | "longestStreak" | "lessonsCompletedCount"

interface StatConfig {
  key: StatKey
  label: string
  icon: LucideIcon
  accent: string
}

const STATS: StatConfig[] = [
  {
    key: "currentStreak",
    label: "Streak",
    icon: Flame,
    accent: "bg-orange-500/10 text-orange-500",
  },
  {
    key: "longestStreak",
    label: "Best Streak",
    icon: Trophy,
    accent: "bg-amber-500/10 text-amber-500",
  },
  {
    key: "lessonsCompletedCount",
    label: "Lessons Completed",
    icon: BookCheck,
    accent: "bg-emerald-500/10 text-emerald-500",
  },
]

const SIZES = {
  md: {
    cell: "flex-col gap-2 px-3 py-4 sm:flex-row sm:gap-3 sm:px-6",
    icon: "size-9 rounded-lg sm:size-10",
    glyph: "size-4 sm:size-5",
    text: "text-center sm:text-left",
    value: "text-xl sm:text-2xl",
    label: "mt-1 text-xs",
  },
  sm: {
    cell: "flex-col gap-1 px-2 py-2.5",
    icon: "size-7 rounded-md",
    glyph: "size-3.5",
    text: "text-center",
    value: "text-base",
    label: "mt-0.5 text-[11px]",
  },
  row: {
    cell: "flex-row gap-2 px-4 py-0",
    icon: "size-8 rounded-lg",
    glyph: "size-4",
    text: "",
    value: "text-base",
    label: "sr-only",
  },
} as const

interface ProfileStatsProps {
  user: Pick<PublicProfile, StatKey>
  size?: keyof typeof SIZES
  className?: string
}

export function ProfileStats({
  user,
  size = "md",
  className,
}: ProfileStatsProps) {
  const s = SIZES[size]

  return (
    <dl className={cn("grid grid-cols-3 divide-x", className)}>
      {STATS.map(({ key, label, icon: Icon, accent }) => (
        <div
          key={key}
		  title={label}
          className={cn(
            "flex min-w-0 select-none items-center justify-center",
            s.cell,
          )}
        >
          <div
            className={cn(
              "flex shrink-0 items-center justify-center",
              s.icon,
              accent,
            )}
          >
            <Icon className={s.glyph} />
          </div>
          <div className={cn("min-w-0", s.text)}>
            <dd className={cn("leading-none font-semibold tabular-nums", s.value)}>
              {user[key]}
            </dd>
            <dt className={cn("text-muted-foreground truncate", s.label)}>
              {label}
            </dt>
          </div>
        </div>
      ))}
    </dl>
  )
}