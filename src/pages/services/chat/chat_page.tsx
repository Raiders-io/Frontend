import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, MessagesSquare, Search, UserRound } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Bubble, BubbleContent } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { UserAvatar } from '@/components/user/UserAvatar'
import { UserBackground } from '@/components/user/UserBackground'
import { useFriendships } from '@/services/user/user_queries'
import { chatService, conversationsQueryKey } from '@/services/chat_service'
import { useChat } from '@/utils/hooks/use_chat'
import { useAuthStore } from '@/utils/stores/auth_store'
import { useChatStore } from '@/utils/stores/chat_store'
import { changePageProfile, changePageUser } from '@/utils/router/changePage'
import { cn } from '@/utils/lib/shadcn'
import { getDisplayName } from '@/utils/lib/user'
import type { Conversation, Message } from '@/utils/types/chat'
import type { PublicProfile } from '@/utils/types/user'
import { Composer } from './composer'
import { MessageText } from './rich_text'

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

/** Messages are grouped per sender and per minute: one timestamp per group. */
const minuteOf = (iso: string) => Math.floor(Date.parse(iso) / 60_000)

/** Same text shadow as UserCard, so text stays readable over a profile background. */
const TEXT_SHADOW = 'drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]'

const messagesQueryKey = (conversationId: number | null) => ['messages', conversationId] as const

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

const formatTime = (date: Date) =>
  date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })

const formatDayLabel = (date: Date) => {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  if (isSameDay(date, today)) return 'Today'
  if (isSameDay(date, yesterday)) return 'Yesterday'
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  })
}

const formatListTime = (date: Date) =>
  isSameDay(date, new Date())
    ? formatTime(date)
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })

/** Most recent activity first: last message, then last update, then creation. */
const activityTime = (item: ChatItem) =>
  Date.parse(
    item.lastMessage?.createdAt ?? item.conversation.updatedAt ?? item.conversation.createdAt ?? '',
  ) || 0

interface ChatItem {
  conversation: Conversation
  profile?: PublicProfile
  title: string
  /** Latest known message: from the loaded thread if any, otherwise from the conversation list. */
  lastMessage?: Message
}

interface MessageGroup {
  senderId: string
  /** Set when the group starts a new day, so a divider is rendered above it. */
  dayLabel: string | null
  messages: Message[]
}

/** Consecutive messages from the same sender, within the same minute and day, form one group. */
function groupMessages(messages: Message[]): MessageGroup[] {
  const groups: MessageGroup[] = []

  messages.forEach((message, index) => {
    const date = new Date(message.createdAt)
    const previous = messages[index - 1]
    const newDay = !previous || !isSameDay(new Date(previous.createdAt), date)
    const current = groups[groups.length - 1]
    const currentLast = current?.messages[current.messages.length - 1]

    const sameBlock =
      !newDay &&
      current !== undefined &&
      current.senderId === message.senderId &&
      currentLast !== undefined &&
      minuteOf(currentLast.createdAt) === minuteOf(message.createdAt)

    if (sameBlock) {
      current.messages.push(message)
    } else {
      groups.push({
        senderId: message.senderId,
        dayLabel: newDay ? formatDayLabel(date) : null,
        messages: [message],
      })
    }
  })

  return groups
}

/* -------------------------------------------------------------------------- */
/*                               Small pieces                                 */
/* -------------------------------------------------------------------------- */

function PeerAvatar({ profile, className }: { profile?: PublicProfile; className?: string }) {
  if (profile) return <UserAvatar user={profile} className={className} />
  return (
    <Avatar className={className}>
      <AvatarFallback className="bg-muted">
        <UserRound className="size-4 text-muted-foreground" />
      </AvatarFallback>
    </Avatar>
  )
}

function DayDivider({ label }: { label: string }) {
  return (
    <div className="my-5 flex items-center gap-3">
      <Separator className="flex-1" />
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Separator className="flex-1" />
    </div>
  )
}

function MessageItem({ message, own, showTime }: { message: Message; own: boolean; showTime: boolean }) {
  return (
    <div className={cn('flex flex-col gap-0.5', own ? 'items-end' : 'items-start')}>
      <Bubble variant={own ? 'default' : 'muted'} align={own ? 'end' : 'start'} className="max-w-full">
        <BubbleContent>
          <MessageText content={message.content} />
        </BubbleContent>
        {showTime && (
          <time
            dateTime={message.createdAt}
            className={cn('px-1 text-[11px] text-muted-foreground', own ? 'text-right' : 'text-left')}
          >
            {formatTime(new Date(message.createdAt))}
          </time>
        )}
      </Bubble>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Sidebar                                   */
/* -------------------------------------------------------------------------- */

interface ConversationSidebarProps {
  items: ChatItem[]
  meId: string
  activeId: number | null
  isPending: boolean
  isError: boolean
  onRetry: () => void
  onSelect: (conversationId: number) => void
  className?: string
}

function ConversationSidebar({
  items,
  meId,
  activeId,
  isPending,
  isError,
  onRetry,
  onSelect,
  className,
}: ConversationSidebarProps) {
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()

  const visible = term
    ? items.filter(
        ({ title, profile }) =>
          title.toLowerCase().includes(term) ||
          (profile?.username.toLowerCase().includes(term) ?? false),
      )
    : items

  let content: ReactNode

  if (isPending) {
    content = Array.from({ length: 4 }, (_, i) => (
      <div key={i} className="flex items-center gap-3 px-3 py-2.5">
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    ))
  } else if (isError) {
    content = (
      <Alert variant="destructive" className="m-2">
        <AlertDescription>Couldn't load your conversations.</AlertDescription>
        <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={onRetry}>
          Try again
        </Button>
      </Alert>
    )
  } else if (items.length === 0) {
    content = (
      <Empty className="border-0 p-4">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessagesSquare />
          </EmptyMedia>
          <EmptyTitle>No conversations yet</EmptyTitle>
          <EmptyDescription>Message a friend to start a conversation.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" size="sm" onClick={() => changePageProfile()}>
            Go to friends
          </Button>
        </EmptyContent>
      </Empty>
    )
  } else if (visible.length === 0) {
    content = (
      <p className="m-0 px-3 py-10 text-center text-sm text-muted-foreground">
        No conversation matches “{query.trim()}”.
      </p>
    )
  } else {
    content = visible.map(({ conversation, profile, title, lastMessage: last }) => {
      const isActive = conversation.id === activeId
      // Only shown when a message is actually known; never claim "no messages" from missing data.
      const preview = last
        ? last.senderId === meId
          ? `You: ${last.content}`
          : last.content
        : null

      return (
        <Button
          key={conversation.id}
          variant="ghost"
          aria-current={isActive ? 'true' : undefined}
          onClick={() => onSelect(conversation.id)}
          className={cn(
            'h-auto w-full justify-start gap-3 rounded-lg px-3 py-2.5 text-left font-normal',
            isActive && 'bg-accent text-accent-foreground',
          )}
        >
          <PeerAvatar profile={profile} className="size-9 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className={cn('truncate text-sm', isActive ? 'font-semibold' : 'font-medium')}>
                {title}
              </span>
              {last && (
                <time dateTime={last.createdAt} className="shrink-0 text-xs text-muted-foreground">
                  {formatListTime(new Date(last.createdAt))}
                </time>
              )}
            </span>
            {preview && (
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">{preview}</span>
            )}
          </span>
        </Button>
      )
    })
  }

  return (
    <aside className={cn('w-full shrink-0 flex-col border-r md:flex md:w-80', className)}>
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-4">
        <h2 className="text-sm font-semibold">Messages</h2>
        {!isPending && !isError && <Badge variant="secondary">{items.length}</Badge>}
      </div>

      <div className="shrink-0 px-3 pb-3">
        <InputGroup className="h-9">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            autoComplete="off"
          />
        </InputGroup>
      </div>

      <Separator />

      <ScrollArea className="min-h-0 flex-1">
        <nav aria-label="Conversations" className="space-y-1 p-2">
          {content}
        </nav>
      </ScrollArea>
    </aside>
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Thread                                   */
/* -------------------------------------------------------------------------- */

interface ChatHeaderProps {
  title: string
  profile?: PublicProfile
  onBack: () => void
}

function ChatHeader({ title, profile, onBack }: ChatHeaderProps) {
  // Same treatment as UserCard: full-bleed profile background, white text with a shadow.
  // Note: the global stylesheet gives every <p> a top margin, so text uses <span> with m-0.
  return (
    <header
      className={cn(
        'relative isolate flex h-16 shrink-0 items-center gap-3 overflow-hidden border-b px-4',
        profile && 'text-white',
      )}
    >
      {profile && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <UserBackground user={profile} className="absolute inset-0 size-full object-cover" />
        </div>
      )}

      <Button
        variant="ghost"
        size="icon"
        className={cn(
          'relative z-10 md:hidden',
          profile && 'text-white hover:bg-white/15 hover:text-white',
        )}
        onClick={onBack}
        aria-label="Back to conversations"
      >
        <ArrowLeft />
      </Button>

      <div className="relative z-10 flex min-w-0 flex-1 items-center gap-3">
        {profile ? (
          <UserAvatar user={profile} className="size-10 shrink-0 ring-2 ring-background" />
        ) : (
          <PeerAvatar className="size-10 shrink-0" />
        )}

        {profile ? (
          <Button
            variant="ghost"
            aria-label={`View ${profile.username}'s profile`}
            onClick={() => changePageUser(profile.username)}
            className="group h-auto min-w-0 flex-1 justify-start gap-0 p-0 text-left text-white hover:bg-transparent hover:text-white"
          >
            <span className="m-0 flex min-w-0 flex-col items-start justify-center p-0">
              <span
                className={cn(
                  'm-0 block max-w-full truncate p-0 text-sm font-bold leading-tight group-hover:underline underline-offset-4',
                  TEXT_SHADOW,
                )}
              >
                {title}
              </span>
              <span
                className={cn(
                  'm-0 block max-w-full truncate p-0 text-xs font-medium leading-tight text-white/90',
                  TEXT_SHADOW,
                )}
              >
                @{profile.username}
              </span>
            </span>
          </Button>
        ) : (
          <span className="m-0 min-w-0 truncate p-0 text-sm font-bold leading-tight">{title}</span>
        )}
      </div>
    </header>
  )
}

interface MessageListProps {
  conversationId: number
  messages: Message[]
  meId: string
  peer?: PublicProfile
  isPending: boolean
  isError: boolean
  onRetry: () => void
}

function MessageList({
  conversationId,
  messages,
  meId,
  peer,
  isPending,
  isError,
  onRetry,
}: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)

  // Keep the newest message in view when the conversation or its content changes.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [conversationId, messages.length])

  if (isPending) {
    return (
      <div className="flex flex-1 flex-col justify-end gap-3 p-6">
        {[60, 40, 72, 50].map((width, i) => (
          <div key={i} className={cn('flex', i % 2 ? 'justify-end' : 'justify-start')}>
            <Skeleton className="h-9 rounded-2xl" style={{ width: `${width}%` }} />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-sm">
          <AlertDescription>Couldn't load this conversation.</AlertDescription>
          <Button variant="outline" size="sm" className="mt-2 w-fit" onClick={onRetry}>
            Try again
          </Button>
        </Alert>
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Empty className="border-0">
          <EmptyHeader>
            <EmptyTitle>No messages yet</EmptyTitle>
            <EmptyDescription>Say hello to start the conversation.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    )
  }

  const groups = groupMessages(messages)

  // Plain overflow container on purpose: Radix ScrollArea wraps its content in a
  // `display: table` element that sizes to the widest line, so one long message
  // stretched the whole thread and pushed every row off to the side.
  return (
    <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
      <div className="flex min-h-full min-w-0 flex-col justify-end px-4 py-4 md:px-6">
        {groups.map((group) => {
          const own = group.senderId === meId

          return (
            <div key={group.messages[0].id}>
              {group.dayLabel && <DayDivider label={group.dayLabel} />}

              <div
                className={cn(
                  'mt-3 flex items-start gap-2',
                  own ? 'justify-end' : 'justify-start',
                )}
              >
                {!own &&
                  (peer ? (
                    <UserAvatar user={peer} className="size-8 shrink-0" />
                  ) : (
                    <PeerAvatar className="size-8 shrink-0" />
                  ))}

                {/* The column has a fixed max width and the bubbles fill it, so a long
                    message wraps inside it instead of resizing the group or its neighbours. */}
                <div
                  className={cn(
                    'flex min-w-0 max-w-[80%] flex-col gap-0.5 md:max-w-[70%]',
                    own ? 'items-end' : 'items-start',
                  )}
                >
                  {group.messages.map((message, index) => (
                    <MessageItem
                      key={message.id}
                      message={message}
                      own={own}
                      showTime={index === group.messages.length - 1}
                    />
                  ))}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export default function ChatPage() {
  const { sendMessage } = useChat()
  const meId = useAuthStore((s) => s.user?.id ?? '')
  const messagesByConversation = useChatStore((s) => s.messages)
  const activeId = useChatStore((s) => s.activeConversationId)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const setMessages = useChatStore((s) => s.setMessages)

  const conversationsQuery = useQuery({
    queryKey: conversationsQueryKey,
    queryFn: chatService.fetchConversations,
  })

  // Real names, avatars and backgrounds come from the friends list: a conversation is only opened with a friend.
  const friendsQuery = useFriendships()

  const messagesQuery = useQuery({
    queryKey: messagesQueryKey(activeId),
    queryFn: () => chatService.fetchMessages(activeId as number),
    enabled: activeId !== null,
  })

  // The socket store is the source of truth for the thread; history is merged into it.
  useEffect(() => {
    if (activeId !== null && messagesQuery.data)
      setMessages(activeId, messagesQuery.data)
  }, [activeId, messagesQuery.data, setMessages])

  const profiles = useMemo(
    () => new Map<string, PublicProfile>((friendsQuery.data?.friends ?? []).map((f) => [f.id, f])),
    [friendsQuery.data],
  )

  const items = useMemo<ChatItem[]>(() => {
    const labelFallback = friendsQuery.isPending ? 'Loading…' : 'Unknown user'

    return (conversationsQuery.data ?? [])
      .map((conversation): ChatItem => {
        const peerId = conversation.participantIds?.find((id) => id !== meId)
        const profile = peerId ? profiles.get(peerId) : undefined
        const title = profile ? getDisplayName(profile) || profile.username : labelFallback
        const thread = messagesByConversation[conversation.id] ?? []
        const lastMessage = thread[thread.length - 1] ?? conversation.lastMessage
        return { conversation, profile, title, lastMessage }
      })
      .sort((a, b) => activityTime(b) - activityTime(a))
  }, [conversationsQuery.data, profiles, meId, friendsQuery.isPending, messagesByConversation])

  const active = items.find((item) => item.conversation.id === activeId)
  const messages = activeId !== null ? messagesByConversation[activeId] ?? [] : []
  const threadPending = activeId !== null && messagesQuery.isPending && messages.length === 0
  const threadError = activeId !== null && messagesQuery.isError && messages.length === 0

  return (
    <div className="mx-auto w-full max-w-6xl p-4 md:p-6">
      <div className="flex h-[calc(100svh-8rem)] min-h-[30rem] overflow-hidden rounded-xl border bg-card">
        <ConversationSidebar
          items={items}
          meId={meId}
          activeId={activeId}
          isPending={conversationsQuery.isPending}
          isError={conversationsQuery.isError}
          onRetry={() => void conversationsQuery.refetch()}
          onSelect={setActiveConversation}
          className={cn(activeId !== null ? 'hidden' : 'flex')}
        />

        <section
          className={cn('min-w-0 flex-1 flex-col', activeId === null ? 'hidden md:flex' : 'flex')}
        >
          {activeId === null ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <Empty className="border-0">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <MessagesSquare />
                  </EmptyMedia>
                  <EmptyTitle>Select a conversation</EmptyTitle>
                  <EmptyDescription>
                    Choose a conversation from the list, or message a friend from their profile.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          ) : (
            <>
              <ChatHeader
                title={active?.title ?? 'Conversation'}
                profile={active?.profile}
                onBack={() => setActiveConversation(null)}
              />

              <MessageList
                conversationId={activeId}
                messages={messages}
                meId={meId}
                peer={active?.profile}
                isPending={threadPending}
                isError={threadError}
                onRetry={() => void messagesQuery.refetch()}
              />

              <Composer
                key={activeId}
                placeholder={`Message ${active?.title ?? 'conversation'}`}
                onSend={(content) => sendMessage(activeId, content)}
              />
            </>
          )}
        </section>
      </div>
    </div>
  )
}
