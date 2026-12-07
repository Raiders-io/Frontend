
import { Card } from "@/components/ui/card"
import { ProfileStats, STAT_THRESHOLDS, type StatKey, type StatValues } from "@/components/user/ProfileStats"
// Point this at wherever ProfileStats.tsx lives in your project:

const KEYS = Object.keys(STAT_THRESHOLDS) as StatKey[]

/** A value inside tier `t`, 60% of the way to the next one */
function valuesForTier(t: number): StatValues {
  return Object.fromEntries(
    KEYS.map((key) => {
      const steps = STAT_THRESHOLDS[key]
      const min = steps[t]
      const next = steps[t + 1]
      return [key, next === undefined ? min : min + Math.floor((next - min) * 0.6)]
    }),
  )
}

const SAMPLES: { title: string; user: StatValues }[] = [
  {
    title: "Learner only (no creator counts passed in)",
    user: { currentStreak: 12, longestStreak: 31, lessonsCompletedCount: 48 },
  },
  {
    title: "Creator, mixed tiers",
    user: {
      currentStreak: 412,
      longestStreak: 412,
      lessonsCompletedCount: 233,
      lessonsCreatedCount: 12,
      examsCreatedCount: 0,
    },
  },
  {
    title: "Everything maxed (hover the medals)",
    user: valuesForTier(9),
  },
]

export default function StatsPreviewPage() {

  return (
    <main className="mx-auto max-w-5xl space-y-10 p-6">
      <section className="space-y-4">
        <h1 className="text-xl font-semibold">Profile card</h1>
        {SAMPLES.map(({ title, user }) => (
          <div key={title} className="space-y-2">
            <p className="text-muted-foreground text-sm">{title}</p>
            <Card className="overflow-hidden py-0">
              <ProfileStats user={user} />
            </Card>
          </div>
        ))}
        <p className="text-muted-foreground text-sm">Narrow card (phone width)</p>
        <Card className="max-w-sm overflow-hidden py-0">
          <ProfileStats user={SAMPLES[1].user} />
        </Card>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">All tiers</h2>
        <Card className="gap-0 divide-y py-0">
          {Array.from({ length: 10 }, (_, tier) => (
            <div key={tier} className="flex items-center gap-3 px-4">
              <span className="text-muted-foreground w-5 text-xs tabular-nums">{tier}</span>
              <ProfileStats user={valuesForTier(tier)} size="sm" className="flex-1" />
            </div>
          ))}
        </Card>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold">Row size</h2>
        <Card className="py-3">
          <ProfileStats user={valuesForTier(6)} size="row" />
        </Card>
      </section>
    </main>
  )
}