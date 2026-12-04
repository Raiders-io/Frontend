
import type { PublicProfile } from "@/utils/types/user"
import { getDisplayName } from "@/utils/lib/user"
import { UserAvatar } from "@/components/user/UserAvatar"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

import { ProfileStats } from "./ProfileStats"

interface Props {
  user: PublicProfile
  actions?: React.ReactNode
}

export function ProfileHeader({ user, actions }: Props) {
  const fullName = getDisplayName(user)

  return (
    <header>
      <Card className="gap-0 py-0">
        <CardContent className="p-5 sm:p-8">
          <div className="flex min-w-0 items-center gap-4 sm:gap-5">
            <UserAvatar
              user={user}
              className="size-16 shrink-0 sm:size-24"
              fallbackClassName="text-2xl sm:text-4xl"
            />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight sm:text-2xl">
                  @{user.username}
                </h1>
                {actions && (
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {actions}
                  </div>
                )}
              </div>
              <p className="text-muted-foreground mt-1! min-h-5 truncate text-sm">
                {fullName}
              </p>
            </div>
          </div>
        </CardContent>

        <Separator />
        <ProfileStats user={user} />
      </Card>
    </header>
  )
}
