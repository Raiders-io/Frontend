import { useTranslation } from 'react-i18next'
import type { ReactNode } from "react"
import { Check, Clock, MessageCircle, Users, X } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
} from "@/components/ui/item"
import { Skeleton } from "@/components/ui/skeleton"

import { UserAvatar } from "@/components/user/UserAvatar"
import { UserAvatarButton } from "@/components/user/UserAvatarButton"
import { UserBackground } from "@/components/user/UserBackground"

import type { PublicProfile } from "@/utils/types/user"
import {
  useAcceptFriendRequest,
  useCancelFriendRequest,
  useDeclineFriendRequest,
  useFriendships,
  useRemoveFriend,
} from "@/services/user/user_queries"

import { IconAction } from "../homemade/IconAction"
import { SectionCard } from "./SectionCard"
import { UnfriendDialog } from "@/pages/user/UnfriendDialog"
import { getErrorMessage } from "@/pages/user/utils"
import { changePageUser } from "@/utils/router/changePage"
import { useMessageFriend } from "@/utils/hooks/use_message_friend"
import { cn } from "@/utils/lib/shadcn"
import { getDisplayName } from "@/utils/lib/user"

const TEXT_SHADOW = "[text-shadow:0_1px_2px_rgba(0,0,0,0.65)]"

function PersonItem({
  user,
  actionsBelow = false,
  children,
}: {
  user: PublicProfile
  actionsBelow?: boolean
  children?: ReactNode
}) {
  const { t } = useTranslation()
  const displayName = getDisplayName(user)
  const title = displayName || user.username

  return (
    <Item
      size="sm"
      className={cn(
        "group/card relative isolate overflow-hidden rounded-lg border transition-[box-shadow,border-color] duration-200 hover:border-primary/50 hover:shadow-md",
        actionsBelow ? "flex-wrap" : "flex-nowrap",
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <UserBackground
          user={user}
          className="absolute inset-0 size-full object-cover"
        />
      </div>

      <ItemMedia>
        <UserAvatarButton
          label={t('viewUsernamesProfile', 'View {{username}}\'s profile', { username: user.username })}
          className="size-10"
          onClick={() => changePageUser(user.username)}
        >
          <UserAvatar user={user} className="size-10 ring-2 ring-background" />
        </UserAvatarButton>
      </ItemMedia>

      <ItemContent className="min-w-0 gap-0">
        <button
          type="button"
          onClick={() => changePageUser(user.username)}
          className={cn(
            "group/name relative z-20 flex w-fit min-w-0 max-w-full cursor-pointer flex-col self-start py-0.5 text-left leading-snug text-white",
            TEXT_SHADOW,
          )}
        >
          <span className="truncate font-bold underline-offset-4 group-hover/name:underline">
            {title}
          </span>
          {displayName && (
            <span className="truncate text-sm font-medium text-white/90 underline-offset-4 group-hover/name:underline">{t('username', '@{{username}}', { username: user.username })}</span>
          )}
        </button>
      </ItemContent>

      {children && (
        <ItemActions
          className={cn(
            "relative z-20 items-center gap-2 rounded-md bg-background/90 p-1.5 backdrop-blur-sm",
            actionsBelow ? "w-full basis-full justify-end" : "shrink-0",
          )}
        >
          {children}
        </ItemActions>
      )}
    </Item>
  )
}

export function FriendsPanel() {
  const { t } = useTranslation()
  const { data, error: loadError, refetch } = useFriendships()
  const messageFriend = useMessageFriend()

  const accept = useAcceptFriendRequest()
  const decline = useDeclineFriendRequest()
  const cancel = useCancelFriendRequest()
  const remove = useRemoveFriend()

  const mutations = [accept, decline, cancel, remove]
  const isBusy = (userId: string) =>
    mutations.some((m) => m.isPending && m.variables === userId)

  const failedMutation = mutations.find((m) => m.isError)
  const error = loadError
    ? getErrorMessage(loadError, "Failed to load friends")
    : failedMutation
      ? getErrorMessage(failedMutation.error, "An error occurred")
      : null

  if (!data) {
    return (
      <SectionCard title="Friends">
        {error ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyTitle>{t('loadingFailed', 'Loading failed')}</EmptyTitle>
              <EmptyDescription>{error}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
              >
                {t('tryAgain', 'Try again')}
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        )}
      </SectionCard>
    )
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {data.received.length > 0 && (
        <SectionCard title={t('receivedRequests', 'Received requests')} count={data.received.length}>
          <ItemGroup className="gap-2">
            {data.received.map((req) => (
              <PersonItem key={req.id} user={req.user} actionsBelow>
                <Button
                  size="sm"
                  disabled={isBusy(req.user.id)}
                  onClick={() => accept.mutate(req.user.id)}
                >
                  <Check />
                  {t('accept', 'Accept')}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={isBusy(req.user.id)}
                  onClick={() => decline.mutate(req.user.id)}
                >
                  <X />
                  {t('decline', 'Decline')}
                </Button>
              </PersonItem>
            ))}
          </ItemGroup>
        </SectionCard>
      )}

      <SectionCard title="Friends" count={data.friends.length}>
        {data.friends.length === 0 ? (
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users />
              </EmptyMedia>
              <EmptyTitle>{t('noFriendsYet', 'No friends yet')}</EmptyTitle>
              <EmptyDescription>
                {t('searchForUsersToSendThemARequest', 'Search for users to send them a request.')}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ItemGroup className="gap-2">
            {data.friends.map((friend) => (
              <PersonItem key={friend.id} user={friend}>
                <IconAction
                  icon={MessageCircle}
                  label={t('messageUsername', 'Message {{username}}', { username: friend.username })}
                  tooltip={t('sendMessage', 'Send message')}
                  onClick={() => messageFriend(friend)}
                />

                <UnfriendDialog
                  username={friend.username}
                  disabled={isBusy(friend.id)}
                  onConfirm={() => remove.mutate(friend.id)}
                />
              </PersonItem>
            ))}
          </ItemGroup>
        )}
      </SectionCard>

      {data.sent.length > 0 && (
        <SectionCard title={t('sentRequests', 'Sent requests')} count={data.sent.length}>
          <ItemGroup className="gap-2">
            {data.sent.map((req) => (
              <PersonItem key={req.id} user={req.friend} actionsBelow>
                <Badge
                  variant="secondary"
                  className="h-5 shrink-0 gap-1 px-1.5 text-[11px] whitespace-nowrap [&>svg]:size-3"
                >
                  <Clock />
                  {t('pending', 'Pending')}
                </Badge>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={isBusy(req.friend.id)}
                  onClick={() => cancel.mutate(req.friend.id)}
                >
                  {t('cancel', 'Cancel')}
                </Button>
              </PersonItem>
            ))}
          </ItemGroup>
        </SectionCard>
      )}
    </div>
  )
}