import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, MessagesSquare, Search, SendHorizonal, UserRound } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Bubble, BubbleContent, BubbleGroup } from '@/components/ui/bubble'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupTextarea } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { UserAvatar } from '@/components/user/UserAvatar'
import { UserAvatarButton } from '@/components/user/UserAvatarButton'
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

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

/** Messages closer together than this share a single timestamp. */
const TIME_GAP_MS = 5 * 60 * 1000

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
const activityTime = (c: Conversation) =>
  Date.parse(c.lastMessage?.createdAt ?? c.updatedAt ?? c.createdAt ?? '') || 0

interface ChatItem {
  conversation: Conversation
  profile?: PublicProfile
  title: string
}

interface MessageGroup {
  senderId: string
  /** Set when the group starts a new day, so a divider is rendered above it. */
  dayLabel: string | null
  messages: Message[]
}

/** Consecutive messages from the same sender on the same day form one group. */
function groupMessages(messages: Message[]): MessageGroup[] {
  const groups: MessageGroup[] = []

  messages.forEach((message, index) => {
    const date = new Date(message.createdAt)
    const previous = messages[index - 1]
    const newDay = !previous || !isSameDay(new Date(previous.createdAt), date)
    const current = groups[groups.length - 1]

    if (!newDay && current && current.senderId === message.senderId) {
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
      <p className="px-3 py-10 text-center text-sm text-muted-foreground">
        No conversation matches “{query.trim()}”.
      </p>
    )
  } else {
    content = visible.map(({ conversation, profile, title }) => {
      const isActive = conversation.id === activeId
      const last = conversation.lastMessage
      const preview = last
        ? last.senderId === meId
          ? `You: ${last.content}`
          : last.content
        : 'No messages yet'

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
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">{preview}</span>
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
  return (
    <header
      className={cn(
        'relative flex h-16 shrink-0 items-center gap-3 overflow-hidden border-b px-4',
        profile && 'text-white',
      )}
    >
      {profile && (
        <>
          <UserBackground user={profile} className="absolute inset-0" />
          <div aria-hidden className="absolute inset-0 bg-linear-to-r from-black/70 via-black/50 to-black/30" />
        </>
      )}

      <Button
        variant="ghost"
        size="icon"
        className={cn('relative md:hidden', profile && 'hover:bg-white/15 hover:text-white')}
        onClick={onBack}
        aria-label="Back to conversations"
      >
        <ArrowLeft />
      </Button>

      <div className="relative flex min-w-0 flex-1 items-center gap-3">
        {profile ? (
          <UserAvatarButton
            label={`View ${profile.username}'s profile`}
            className="size-10 shrink-0"
            onClick={() => changePageUser(profile.username)}
          >
            <UserAvatar user={profile} className="size-10" />
          </UserAvatarButton>
        ) : (
          <PeerAvatar className="size-10 shrink-0" />
        )}

        <div className="min-w-0">
          <p className="truncate text-sm leading-none font-semibold">{title}</p>
          {profile && (
            <p className="mt-1 truncate text-xs leading-none opacity-80">@{profile.username}</p>
          )}
        </div>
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

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="flex min-h-full flex-col justify-end px-4 py-4 md:px-6">
        {groups.map((group) => {
          const own = group.senderId === meId

          return (
            <div key={group.messages[0].id}>
              {group.dayLabel && <DayDivider label={group.dayLabel} />}

              <div
                className={cn(
                  'mt-3 flex items-end gap-2',
                  own ? 'justify-end' : 'justify-start',
                )}
              >
                {!own && <PeerAvatar profile={peer} className="size-7 shrink-0" />}

                <BubbleGroup className="min-w-0 gap-0.5">
                  {group.messages.map((message, index) => {
                    const next = group.messages[index + 1]
                    const showTime =
                      !next ||
                      Date.parse(next.createdAt) - Date.parse(message.createdAt) >= TIME_GAP_MS

                    return (
                      <Bubble
                        key={message.id}
                        variant={own ? 'default' : 'muted'}
                        align={own ? 'end' : 'start'}
                      >
                        <BubbleContent className="whitespace-pre-wrap">{message.content}</BubbleContent>
                        {showTime && (
                          <time
                            dateTime={message.createdAt}
                            className={cn(
                              'px-1 text-[11px] text-muted-foreground',
                              own ? 'text-right' : 'text-left',
                            )}
                          >
                            {formatTime(new Date(message.createdAt))}
                          </time>
                        )}
                      </Bubble>
                    )
                  })}
                </BubbleGroup>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>
    </ScrollArea>
  )
}

interface ComposerProps {
  placeholder: string
  onSend: (content: string) => void
}

/** Keyed by conversation in the parent, so the draft resets when the conversation changes. */
function Composer({ placeholder, onSend }: ComposerProps) {
  const [draft, setDraft] = useState('')
  const canSend = draft.trim().length > 0

  const submit = (event?: FormEvent) => {
    event?.preventDefault()
    const content = draft.trim()
    if (!content) return
    onSend(content)
    setDraft('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={submit} className="shrink-0 border-t p-3 md:p-4">
      <InputGroup className="h-auto min-h-10 items-end">
        <InputGroupTextarea
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          aria-label="Message"
          className="max-h-40 field-sizing-content min-h-10"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            disabled={!canSend}
            aria-label="Send message"
          >
            <SendHorizonal />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <p className="mt-1.5 hidden items-center gap-1 px-1 text-[11px] text-muted-foreground md:flex">
        <Kbd>Enter</Kbd> to send · <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> for a new line
      </p>
    </form>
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

    return [...(conversationsQuery.data ?? [])]
      .sort((a, b) => activityTime(b) - activityTime(a))
      .map((conversation) => {
        const peerId = conversation.participantIds?.find((id) => id !== meId)
        const profile = peerId ? profiles.get(peerId) : undefined
        const title = profile ? getDisplayName(profile) || profile.username : labelFallback
        return { conversation, profile, title }
      })
  }, [conversationsQuery.data, profiles, meId, friendsQuery.isPending])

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
