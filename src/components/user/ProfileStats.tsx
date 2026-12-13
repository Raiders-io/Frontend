import type { CSSProperties, PointerEvent } from "react"
import {
  Award,
  BookCheck,
  Flame,
  PenLine,
  ScrollText,
  Trophy,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/utils/lib/shadcn"

export type StatKey =
  | "currentStreak"
  | "longestStreak"
  | "lessonsCompletedCount"
  | "lessonsCreatedCount"
  | "examsCreatedCount"
  | "examScore"

type Motion = "flicker" | "wiggle" | "float" | "write" | "stamp"
type Kind = "unranked" | "tint" | "material" | "holo"

interface Material {
  face: readonly [light: string, mid: string, deep: string]
  ink: string
  edge: string
  /** Dark face with light ink */
  dark: boolean
}

const m = (
  light: string,
  mid: string,
  deep: string,
  ink: string,
  { dark = false, edge = mid }: { dark?: boolean; edge?: string } = {},
): Material => ({ face: [light, mid, deep], ink, edge, dark })

const obsidian = (accent: string) =>
  m("#4b4e58", "#18191d", "#060607", accent, { dark: true, edge: accent })

interface StatConfig {
  key: StatKey
  label: string
  icon: LucideIcon
  accent: string
  motion: Motion
  unit: [singular: string, plural: string]
  /** Minimum value for each of the 10 tiers */
  thresholds: readonly number[]
  /** Name of each of the 10 tiers */
  names: readonly string[]
  /** Materials for tiers 2 – 8 */
  materials: readonly Material[]
  embers?: boolean
}

const DAYS = [0, 1, 3, 7, 14, 30, 60, 100, 200, 365] as const

const STATS: StatConfig[] = [
  {
    key: "currentStreak",
    label: "Streak",
    icon: Flame,
    accent: "#f97316",
    motion: "flicker",
    unit: ["day", "days"],
    thresholds: DAYS,
    embers: true,
    names: [
      "Unlit",
      "Spark",
      "Ember",
      "Kindled",
      "Blaze",
      "Bonfire",
      "Inferno",
      "Wildfire",
      "Blue flame",
      "Eternal flame",
    ],
    materials: [
      m("#ffd8b5", "#f08a4b", "#a2421a", "#4a1a05"),
      m("#ffe0a3", "#f7a531", "#b4570c", "#4d2304"),
      m("#ffe98f", "#ff9524", "#cc3a10", "#4f1300"),
      m("#ffd36b", "#f25c1f", "#9e1c0c", "#fff4e0", { dark: true }),
      m("#ffb066", "#e2321b", "#7a0d12", "#fff1dc", { dark: true }),
      m("#ff9a5c", "#c2183a", "#4c0a24", "#ffe2b8", { dark: true }),
      m("#d6f5ff", "#3aa0ff", "#2a2fbf", "#ffffff", {
        dark: true,
        edge: "#5ab4ff",
      }),
    ],
  },
  {
    key: "longestStreak",
    label: "Best Streak",
    icon: Trophy,
    accent: "#d9a515",
    motion: "wiggle",
    unit: ["day", "days"],
    thresholds: DAYS,
    names: [
      "Unranked",
      "Initiate",
      "Copper",
      "Bronze",
      "Silver",
      "Gold",
      "Platinum",
      "Diamond",
      "Onyx",
      "Mythic",
    ],
    materials: [
      m("#f6c1a0", "#c8774a", "#8a4523", "#4a210c"),
      m("#ecd0a1", "#b4823f", "#6f4b1c", "#3a270b"),
      m("#fbfcfd", "#c8d0da", "#8892a0", "#343c48", { edge: "#a3adba" }),
      m("#fff4c2", "#e9bb2a", "#a37506", "#523700", { edge: "#d9a515" }),
      m("#ffffff", "#ebe7f7", "#b8afd9", "#3b3361", { edge: "#b4a9e0" }),
      m("#f3fbff", "#a9d8fb", "#6aaee8", "#0d3762", { edge: "#7dbdf2" }),
      obsidian("#f2c94c"),
    ],
  },
  {
    key: "lessonsCompletedCount",
    label: "Lessons Completed",
    icon: BookCheck,
    accent: "#10b981",
    motion: "float",
    unit: ["lesson", "lessons"],
    thresholds: [0, 1, 5, 10, 25, 50, 100, 200, 350, 500],
    names: [
      "Newcomer",
      "Learner",
      "Reader",
      "Student",
      "Scholar",
      "Adept",
      "Expert",
      "Master",
      "Sage",
      "Luminary",
    ],
    materials: [
      m("#e3f7e8", "#9ad7aa", "#4a9a62", "#143d22"),
      m("#d4f7e6", "#62d39b", "#23905d", "#0b3a22"),
      m("#c8f5dc", "#2fbf7a", "#0f7a48", "#f1fff7", { dark: true }),
      m("#a8eccc", "#14a37a", "#0a5c47", "#eafff6", { dark: true }),
      m("#8fe0c9", "#0d8a74", "#06403a", "#d9fff4", { dark: true }),
      m("#5fcf9c", "#0b6b46", "#032a1c", "#c9ffe6", { dark: true }),
      obsidian("#34d399"),
    ],
  },
  {
    key: "lessonsCreatedCount",
    label: "Lessons Created",
    icon: PenLine,
    accent: "#6366f1",
    motion: "write",
    unit: ["lesson", "lessons"],
    thresholds: [0, 1, 3, 5, 10, 25, 50, 100, 200, 500],
    names: [
      "Unpublished",
      "Contributor",
      "Writer",
      "Author",
      "Editor",
      "Educator",
      "Curator",
      "Mentor",
      "Architect",
      "Visionary",
    ],
    materials: [
      m("#ffffff", "#eee8da", "#c4b89c", "#3d3527", { edge: "#c4b89c" }),
      m("#eef0ff", "#b4bdf7", "#6672cf", "#1d2363"),
      m("#e2e7ff", "#8291f2", "#3a47b8", "#ffffff", { dark: true }),
      m("#cfd6ff", "#5566e6", "#232b8f", "#ffffff", { dark: true }),
      m("#8fb0ff", "#2c4fc7", "#0f1f6b", "#ffe08a", {
        dark: true,
        edge: "#4a6fe0",
      }),
      m("#dccdff", "#7b4fe0", "#3a1a8c", "#ffffff", { dark: true }),
      obsidian("#a5b4fc"),
    ],
  },
  {
    key: "examsCreatedCount",
    label: "Exams Created",
    icon: ScrollText,
    accent: "#f43f5e",
    motion: "stamp",
    unit: ["exam", "exams"],
    thresholds: [0, 1, 2, 5, 10, 20, 40, 75, 150, 300],
    names: [
      "Unpublished",
      "Proctor",
      "Examiner",
      "Assessor",
      "Inspector",
      "Arbiter",
      "Warden",
      "Grand Examiner",
      "Oracle",
      "Paragon",
    ],
    materials: [
      m("#fde4e7", "#f1a0ab", "#b54a5d", "#4a0f1c"),
      m("#ffe3d8", "#e7a48f", "#a35a48", "#46190f"),
      m("#ffd3dc", "#e2506f", "#8c1631", "#ffffff", { dark: true }),
      m("#ffa3b6", "#c8173f", "#5e0518", "#ffe8ec", { dark: true }),
      m("#e98597", "#8e1430", "#3d0412", "#ffd79e", { dark: true }),
      m("#f3c9ff", "#b23fd0", "#4f0d6b", "#ffffff", { dark: true }),
      obsidian("#fb7185"),
    ],
  },
  {
    key: "examScore",
    label: "Exam Score",
    icon: Award,
    accent: "#0ea5e9",
    motion: "stamp",
    unit: ["point", "points"],
    thresholds: [0, 25, 40, 50, 60, 70, 80, 90, 95, 100],
    names: [
      "Failed",
      "Weak",
      "Fair",
      "Passed",
      "Decent",
      "Good",
      "Great",
      "Excellent",
      "Outstanding",
      "Perfect",
    ],
    materials: [
      // 40 – Fair : cuivre
      m("#f6c1a0", "#c8774a", "#8a4523", "#4a210c"),
      // 50 – Passed : argent
      m("#fbfcfd", "#c8d0da", "#8892a0", "#343c48", { edge: "#a3adba" }),
      // 60 – Decent : bleu clair
      m("#d6efff", "#7cc4f5", "#2f86c9", "#08304f"),
      // 70 – Good : sarcelle sombre
      m("#8fe0e0", "#0e9aa7", "#064b57", "#e6ffff", { dark: true }),
      // 80 – Great : or
      m("#fff4c2", "#e9bb2a", "#a37506", "#523700", { edge: "#d9a515" }),
      // 90 – Excellent : platine
      m("#ffffff", "#ebe7f7", "#b8afd9", "#3b3361", { edge: "#b4a9e0" }),
      // 95 – Outstanding : obsidienne dorée
      obsidian("#f2c94c"),
    ],
  },
]

const ALL_KEYS = STATS.map((s) => s.key)

const SIZES = {
  // Lays out by the card's width, not the viewport: 3 + 2 when narrow,
  // one row of 5 from 34rem, medal beside the number from 64rem.
  md: {
    list: "@container flex flex-wrap gap-px bg-border",
    cell: "grow basis-[30%] bg-card flex-col gap-2 px-2 py-4 @[34rem]:basis-0 @[64rem]:flex-row @[64rem]:gap-3 @[64rem]:px-5",
    medal: "size-11 @[64rem]:size-12",
    glyph: "size-[18px] @[64rem]:size-5",
    text: "w-full text-center @[64rem]:w-auto @[64rem]:text-left",
    value: "text-xl @[34rem]:text-2xl",
    label: "mt-1 text-xs",
  },
  sm: {
    list: "flex divide-x",
    cell: "flex-1 flex-col gap-1.5 px-1.5 py-2.5",
    medal: "size-8",
    glyph: "size-3.5",
    text: "w-full text-center",
    value: "text-base",
    label: "mt-0.5 text-[11px]",
  },
  row: {
    list: "flex divide-x",
    cell: "flex-1 flex-row gap-2 px-3 py-0",
    medal: "size-9",
    glyph: "size-4",
    text: "",
    value: "text-base",
    label: "sr-only",
  },
} as const

const EMBERS = [
  { x: "22%", size: 3, delay: "0s" },
  { x: "50%", size: 4, delay: "0.6s" },
  { x: "74%", size: 3, delay: "1.1s" },
  { x: "38%", size: 2, delay: "1.6s" },
]

const SPARKLES = [
  { x: "-10%", y: "8%", delay: "0s" },
  { x: "98%", y: "-4%", delay: "0.9s" },
  { x: "94%", y: "84%", delay: "1.7s" },
  { x: "-6%", y: "82%", delay: "2.4s" },
]

function getProgress(value: number, thresholds: readonly number[]) {
  let tier = 0
  thresholds.forEach((min, i) => {
    if (value >= min) tier = i
  })
  const next = thresholds[tier + 1]
  const progress =
    next === undefined
      ? 1
      : (value - thresholds[tier]) / (next - thresholds[tier])
  return { tier, next, progress: Math.min(1, Math.max(0, progress)) }
}

function describe(
  stat: StatConfig,
  value: number,
  tier: number,
  next?: number,
) {
  const current = stat.names[tier]
  if (next === undefined) return `${current}, the highest tier.`
  const remaining = next - value
  const unit = stat.unit[remaining === 1 ? 0 : 1]
  return `${current}. ${remaining} more ${unit} to ${stat.names[tier + 1]}.`
}

function getKind(tier: number): Kind {
  if (tier === 0) return "unranked"
  if (tier === 1) return "tint"
  if (tier === 9) return "holo"
  return "material"
}

function getVars(stat: StatConfig, tier: number, kind: Kind) {
  const vars: Record<string, string> = {
    "--accent": stat.accent,
    "--speed": `${(3.4 - tier * 0.22).toFixed(2)}s`,
  }
  if (kind !== "material") return vars as CSSProperties

  const mat = stat.materials[tier - 2]
  const [light, mid, deep] = mat.face
  vars["--face"] =
    `linear-gradient(145deg, ${light} 0%, ${mid} 50%, ${deep} 100%)`
  vars["--ink"] = mat.ink
  vars["--edge"] = mat.edge
  vars["--spark"] = light
  vars["--gloss"] = mat.dark ? "0.22" : "0.5"
  vars["--emboss"] = mat.dark
    ? "drop-shadow(0 1px 0 rgb(0 0 0 / 0.45))"
    : "drop-shadow(0 1px 0 rgb(255 255 255 / 0.45))"
  if (tier >= 5) {
    vars["--halo"] =
      `color-mix(in oklch, ${mat.edge} ${30 + (tier - 5) * 8}%, transparent)`
  }
  return vars as CSSProperties
}

/** Tilts the holo medal and moves its glare toward the pointer. */
function trackHolo(e: PointerEvent<HTMLElement>) {
  const medal = e.currentTarget.querySelector<HTMLElement>("[data-kind='holo']")
  if (!medal || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return
  const r = medal.getBoundingClientRect()
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
  const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
  medal.style.setProperty("--mx", `${x * 100}%`)
  medal.style.setProperty("--my", `${y * 100}%`)
  medal.style.setProperty("--rx", `${(0.5 - y) * 22}deg`)
  medal.style.setProperty("--ry", `${(x - 0.5) * 22}deg`)
}

function resetHolo(e: PointerEvent<HTMLElement>) {
  const medal = e.currentTarget.querySelector<HTMLElement>("[data-kind='holo']")
  for (const prop of ["--mx", "--my", "--rx", "--ry"])
    medal?.style.removeProperty(prop)
}

interface MedalProps {
  stat: StatConfig
  tier: number
  progress: number
  index: number
  sizeClass: string
  glyphClass: string
}

function Medal({
  stat,
  tier,
  progress,
  index,
  sizeClass,
  glyphClass,
}: MedalProps) {
  const Icon = stat.icon
  const kind = getKind(tier)

  return (
    <div
      aria-hidden
      data-kind={kind}
      data-shine={tier >= 7 && tier < 9 ? "" : undefined}
      style={getVars(stat, tier, kind)}
      className={cn("stat-medal", sizeClass)}
    >
      {kind === "holo" ? (
        <span className="stat-medal-holo-ring" />
      ) : (
        <svg viewBox="0 0 40 40" className="stat-medal-ring">
          <circle
            cx="20"
            cy="20"
            r="19"
            pathLength={100}
            className="stat-medal-track"
          />
          {progress > 0 && (
            <circle
              cx="20"
              cy="20"
              r="19"
              pathLength={100}
              className="stat-medal-progress"
              style={{
                strokeDashoffset: 100 - progress * 100,
                animationDelay: `${index * 80}ms`,
              }}
            />
          )}
        </svg>
      )}

      <div className="stat-medal-face">
        {kind === "holo" && <span className="stat-medal-glare" />}
        <Icon
          className={cn("stat-glyph", glyphClass)}
          strokeWidth={2.25}
          data-motion={tier >= 3 ? stat.motion : undefined}
        />
      </div>

      {stat.embers &&
        tier >= 6 &&
        EMBERS.map((p, i) => (
          <span
            key={i}
            className="stat-ember"
            style={{
              left: p.x,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
            }}
          />
        ))}

      {kind === "holo" &&
        SPARKLES.map((p, i) => (
          <span
            key={i}
            className="stat-sparkle"
            style={{ left: p.x, top: p.y, animationDelay: p.delay }}
          />
        ))}
    </div>
  )
}

/** Tier thresholds per stat, e.g. for a preview page or a "next tier" hint. */
export const STAT_THRESHOLDS = Object.fromEntries(
  STATS.map((stat) => [stat.key, stat.thresholds]),
) as Record<StatKey, readonly number[]>

export function getStatTier(statKey: StatKey, value: number) {
  const stat = STATS.find((s) => s.key === statKey)!
  const { tier } = getProgress(value, stat.thresholds)
  return { tier, name: stat.names[tier] }
}

/** Label, icon, units and tier names per stat, so other pages match the profile. */
export const STAT_INFO = Object.fromEntries(
  STATS.map(({ key, label, icon, unit, names }) => [
    key,
    { label, icon, unit, names },
  ]),
) as Record<StatKey, Pick<StatConfig, "label" | "icon" | "unit" | "names">>

/** The badge of one stat at a given tier, with a full ring. Decorative. */
export function StatBadge({
  statKey,
  tier,
  size = "md",
}: {
  statKey: StatKey
  tier: number
  size?: keyof typeof SIZES
}) {
  const index = ALL_KEYS.indexOf(statKey)
  const holo = tier === 9

  return (
    <div
      className="shrink-0"
      onPointerMove={holo ? trackHolo : undefined}
      onPointerLeave={holo ? resetHolo : undefined}
    >
      <Medal
        stat={STATS[index]}
        tier={tier}
        progress={tier > 0 ? 1 : 0}
        index={index}
        sizeClass={SIZES[size].medal}
        glyphClass={SIZES[size].glyph}
      />
    </div>
  )
}

/**
 * Any object with some of the stat fields. A stat whose value is
 * undefined is hidden, so a PublicProfile without the creator counts
 * shows the three learner stats only.
 */
export type StatValues = Partial<Record<StatKey, number | null>>

interface ProfileStatsProps {
  user: StatValues
  size?: keyof typeof SIZES
  /** Which stats to show, in order. Defaults to every stat present on `user`. */
  stats?: StatKey[]
  className?: string
}

export function ProfileStats({
  user,
  size = "md",
  stats = ALL_KEYS,
  className,
}: ProfileStatsProps) {
  const s = SIZES[size]
  const visible = stats
    .map((key) => STATS.find((stat) => stat.key === key))
    .filter(
      (stat): stat is StatConfig => !!stat && user[stat.key] !== undefined,
    )

  return (
    <dl className={cn(s.list, className)}>
      {visible.map((stat, index) => {
        const value = user[stat.key] ?? 0
        const { tier, next, progress } = getProgress(value, stat.thresholds)
        const description = describe(stat, value, tier, next)
        const holo = tier === 9

        return (
          <div
            key={stat.key}
            title={description}
            data-tier={tier}
            onPointerMove={holo ? trackHolo : undefined}
            onPointerLeave={holo ? resetHolo : undefined}
            className={cn(
              "flex min-w-0 select-none items-center justify-center",
              s.cell,
            )}
          >
            <Medal
              stat={stat}
              tier={tier}
              progress={progress}
              index={index}
              sizeClass={s.medal}
              glyphClass={s.glyph}
            />
            <div className={cn("min-w-0", s.text)}>
              <dd
                className={cn(
                  "leading-none font-semibold tabular-nums",
                  s.value,
                )}
              >
                {value}
                <span className="sr-only">. {description}</span>
              </dd>
              <dt className={cn("text-muted-foreground truncate", s.label)}>
                {stat.label}
              </dt>
            </div>
          </div>
        )
      })}
    </dl>
  )
}
