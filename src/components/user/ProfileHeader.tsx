import type { PublicProfile } from "@/utils/types/user"
import { getDisplayName } from "@/utils/lib/user"
import { UserAvatar } from "@/components/user/UserAvatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Award } from "lucide-react"

import { ProfileStats, type StatValues } from "./ProfileStats"
import { changePageBadges } from "@/utils/router/changePage"
import { useTranslation } from 'react-i18next'

interface Props {
  user: PublicProfile
  actions?: React.ReactNode
  /**
   * Stats that aren't part of PublicProfile, e.g.
   * { lessonsCreatedCount: 12, examsCreatedCount: 3 }.
   * Leave a key out (or undefined while loading) to hide that stat.
   */
  extraStats?: StatValues
}

export function ProfileHeader({ user, actions, extraStats }: Props) {
  const { t } = useTranslation()
  const fullName = getDisplayName(user)


  return (
    <header>
      <Card className="relative gap-0 overflow-hidden py-0">
        {actions && (
          <div className="absolute top-3 right-3 z-10 flex flex-wrap items-center justify-end gap-2 sm:top-4 sm:right-4">
            {actions}
          </div>
        )}

        <CardContent className="relative p-5 sm:p-8">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <UserAvatar
              user={user}
              className="size-16 shrink-0 sm:size-24"
              fallbackClassName="text-2xl sm:text-4xl"
            />

            <div className="min-w-0 flex-1">
              <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight sm:text-2xl">{t('username', '@{{username}}', { username: user.username })}</h1>
              <p className="text-muted-foreground mt-1! min-h-5 truncate text-sm">
                {fullName}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={changePageBadges}
            className="text-muted-foreground hover:text-foreground absolute right-3 bottom-3 h-7 gap-1.5 px-2 text-xs sm:right-4 sm:bottom-4"
          >
            <Award className="size-3.5" aria-hidden="true" />
            {t('badges', 'Badges')}
          </Button>
        </CardContent>

        <Separator />
        <ProfileStats
          user={{
            currentStreak: user.currentStreak,
            longestStreak: user.longestStreak,
            lessonsCompletedCount: user.lessonsCompletedCount,
            ...extraStats,
          }}
        />
      </Card>
    </header>
  )
}