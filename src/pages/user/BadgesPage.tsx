import { useState } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  STAT_INFO,
  STAT_THRESHOLDS,
  StatBadge,
  type StatKey,
} from "@/components/user/ProfileStats"
import { cn } from "@/utils/lib/shadcn"
import { useTranslation } from 'react-i18next'

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Young+Serif&display=swap');

.bd-display { font-family: 'Young Serif', ui-serif, Georgia, serif; font-weight: 400; }

@keyframes bd-rise { from { opacity: 0; transform: translateY(14px) scale(.96); } }
@keyframes bd-sheen { from { transform: translateX(-120%); } to { transform: translateX(120%); } }

.bd-rise { animation: bd-rise .6s cubic-bezier(.16,1,.3,1) both; }
.bd-sheen {
  position: absolute; inset: 0; pointer-events: none; transform: translateX(-120%);
  background: linear-gradient(105deg, transparent 35%, color-mix(in oklab, currentColor 14%, transparent) 50%, transparent 65%);
  animation: bd-sheen 1.6s .2s cubic-bezier(.4,0,.2,1);
}

@media (prefers-reduced-motion: reduce) {
  .bd-rise, .bd-sheen { animation: none; }
}
`

/* ------------------------------------------------------------------ */
/*  Data (tiers and requirements are derived from STAT_THRESHOLDS)     */
/* ------------------------------------------------------------------ */

const KEYS = Object.keys(STAT_THRESHOLDS) as StatKey[]
const TIER_COUNT = Math.max(...KEYS.map((k) => STAT_THRESHOLDS[k].length))
const MAX_TIER = TIER_COUNT - 1
const TIERS = Array.from({ length: TIER_COUNT }, (_, t) => t)

const nf = new Intl.NumberFormat("en-US")

const needOf = (key: StatKey, t: number) => {
  const steps = STAT_THRESHOLDS[key]
  return steps[Math.min(t, steps.length - 1)]
}

const unitOf = (key: StatKey, value: number) => STAT_INFO[key].unit[value === 1 ? 0 : 1]

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */

/** Pick a tier to see its five badges. */
function TierExplorer() {
  const { t } = useTranslation()
  const [tier, setTier] = useState(1)
  const isSummit = tier === MAX_TIER
  const muted = isSummit ? "text-primary-foreground/65" : "text-muted-foreground"

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6" aria-label={t('tierByTier', 'Tier by tier')}>
      <Card
        className={`relative items-center gap-6 overflow-hidden rounded-3xl px-4 py-6 transition-colors duration-500 sm:px-10 sm:py-10 ${
          isSummit ? "border-primary bg-primary text-primary-foreground shadow-2xl" : "shadow-sm"
        }`}
      >
        {isSummit && <div className="bd-sheen" aria-hidden="true" />}

        <div className="relative flex flex-wrap justify-center gap-2" role="group" aria-label={t('chooseATier', 'Choose a tier')}>
          {TIERS.map((n) => (
            <Button
              key={n}
              type="button"
              size="icon"
              variant="outline"
              onClick={() => setTier(n)}
              aria-label={t('tierT', 'Tier {{t}}', { t: n })}
              aria-pressed={n === tier}
              className={cn(
                "size-9 rounded-full tabular-nums transition-colors",
                n === tier
                  ? isSummit
                    ? "border-white bg-white text-neutral-950 hover:bg-white/90 hover:text-neutral-950"
                    : "border-primary bg-primary text-white dark:text-neutral-950 hover:bg-primary/90 hover:text-white dark:hover:text-neutral-950"
                  : "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              {n}
            </Button>
          ))}
        </div>

        <div className="text-center" aria-live="polite">
          <h2 className="bd-display text-4xl sm:text-5xl">{t('tierTier', 'Tier {{tier}}', { tier })}</h2>
          <p className={`mt-1 text-sm ${muted}`}>
            {isSummit ? t('highestTier', 'Highest tier') : tier === 0 ? t('startingPoint', 'Starting point') : t('valToTheTop', '{{val}} to the top', { val: MAX_TIER - tier })}
          </p>
        </div>

        <ul
          key={tier}
          className="bd-rise flex w-full max-w-4xl flex-wrap justify-center gap-y-6 rounded-2xl bg-card px-2 py-6 text-card-foreground"
        >
          {KEYS.map((key) => {
            const need = needOf(key, tier)
            return (
              <li key={key} className="flex min-w-0 basis-1/2 flex-col items-center gap-2 px-1 text-center sm:basis-1/5">
                <StatBadge statKey={key} tier={tier} />
                <p className="bd-display text-base leading-tight">{STAT_INFO[key].names[tier]}</p>
                <p className="text-xs text-muted-foreground">{STAT_INFO[key].label}</p>
                <p className="text-sm font-medium tabular-nums">
                  {nf.format(need)} {unitOf(key, need)}
                </p>
              </li>
            )
          })}
        </ul>
      </Card>
    </section>
  )
}

/** Every requirement side by side, for reference. */
function Requirements() {
  const { t } = useTranslation()
  /** What each stat counts. Labels, icons and tier names come from ProfileStats. */
  const ABOUT: Record<StatKey, string> = {
    currentStreak: t('aboutCurrentStreak', 'Your ongoing run of consecutive days.'),
    longestStreak: t('aboutLongestStreak', 'Your best run so far.'),
    lessonsCompletedCount: t('aboutLessonsCompleted', 'Lessons you have finished.'),
    lessonsCreatedCount: t('aboutLessonsCreated', 'Lessons you have published for the community.'),
    examsCreatedCount: t('aboutExamsCreated', 'Exams you have built to test other members.'),
  }
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28" aria-labelledby="all">
      <h2 id="all" className="bd-display text-center text-3xl sm:text-4xl">
        {t('allRequirements', 'All requirements')}
      </h2>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        {t('eachTierHasItsOwnNameTheNumberIsTheMinimumNeededToReachIt', 'Each tier has its own name. The number is the minimum needed to reach it.')}
      </p>
      <Card className="mt-10 gap-0 overflow-x-auto rounded-3xl py-0">
        <table className="w-full min-w-[36rem] text-sm">
          <thead>
            <tr className="border-b align-top">
              <th scope="col" className="sticky left-0 bg-card p-3 text-left font-medium sm:px-6">
                {t('tier', 'Tier')}
              </th>
              {KEYS.map((key) => {
                const { label, icon: Icon } = STAT_INFO[key]
                return (
                  <th key={key} scope="col" className="w-[18%] p-3 text-left font-medium">
                    <Icon className="mb-2 size-4" aria-hidden="true" />
                    {label}
                    <span className="mt-1 hidden text-xs font-normal text-muted-foreground md:block">
                      {ABOUT[key]}
                    </span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y">
            {TIERS.map((t) => (
              <tr key={t}>
                <th scope="row" className="sticky left-0 bg-card p-3 text-left font-medium sm:px-6">
                  {t === MAX_TIER ? <Badge>{t}</Badge> : t}
                </th>
                {KEYS.map((key) => {
                  const need = needOf(key, t)
                  return (
                    <td key={key} className="p-3 align-top">
                      <StatBadge statKey={key} tier={t} />
                      <span className="bd-display mt-2 block text-base">{STAT_INFO[key].names[t]}</span>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {nf.format(need)} {unitOf(key, need)}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function BadgesPage() {
  const { t } = useTranslation()
  const FAQ = [
    {
      q: t('faqAwardedQuestion', 'How are badges awarded?'),
      a: t('faqAwardedAnswer', 'Each stat has its own badge. When your stat reaches the number listed for a tier, the badge takes that tier\'s name and look.'),
    },
    {
      q: t('faqAdvanceQuestion', 'Do I need every requirement to advance?'),
      a: t('faqAdvanceAnswer', 'No. The five badges progress independently, so you can be far ahead in one and just starting in another.'),
    },
    {
      q: t('faqSameQuestion', 'Are the requirements the same for everyone?'),
      a: t('faqSameAnswer', 'Yes. Every member climbs the same thresholds, so a badge means the same thing on every profile.'),
    },
    {
      q: t('faqStreakQuestion', 'What happens to my badges when my streak breaks?'),
      a: t('faqStreakAnswer', 'The Streak badge follows your current run, so it drops back when the run restarts. The Best Streak badge keeps your longest run, so it stays.'),
    },
  ]
  return (
    <div className="bg-background text-foreground">
      <style>{CSS}</style>

      <header className="mx-auto max-w-3xl px-4 pb-12 pt-16 text-center sm:px-6 sm:pt-24">
        <h1 className="bd-display text-5xl leading-[1.05] tracking-tight sm:text-7xl">
          {t('theBadgeSystem', 'The badge system')}
        </h1>
        <p className="mx-auto mt-5 max-w-md leading-relaxed text-muted-foreground">{t('lengthBadgesTier_countTiersPickATierToSeeItsBadges', '{{length}} badges, {{TIER_COUNT}} tiers.\n          Pick a tier to see its badges.', { length: KEYS.length, TIER_COUNT })}</p>
      </header>

      <TierExplorer />
      <Requirements />

      <section className="mx-auto max-w-2xl px-4 pb-24 sm:px-6" aria-labelledby="faq">
        <h2 id="faq" className="bd-display text-center text-3xl sm:text-4xl">
          {t('questions', 'Questions')}
        </h2>
        <Accordion type="single" collapsible className="mt-8">
          {FAQ.map((item) => (
            <AccordionItem key={item.q} value={item.q}>
              <AccordionTrigger className="text-base">{item.q}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  )
}