import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  MessagesSquare,
  MessageCircle,
  Users,
  Sparkles,
} from "lucide-react"
import { useChat } from "@/utils/hooks/use_chat"
import { useChatStore } from "@/utils/stores/chat_store"
import { useAuthStore } from "@/utils/stores/auth_store"
import { chatService } from "@/services/chat_service"
import { userService } from "@/services/user/user_service"
import { avatarColor, initials } from "@/utils/lib/avatar"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ConversationList } from "./conversation_list"
import { MessageThread } from "./message_thread"
import { MessageInput } from "./message_input"

export default function ChatPage() {
  const { sendMessage } = useChat()
  const currentUserId = useAuthStore((s) => s.user?.id ?? "")
  const messages = useChatStore((s) => s.messages)
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const setMessages = useChatStore((s) => s.setMessages)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const prependMessages = useChatStore((s) => s.prependMessages)

  const [userMap, setUserMap] = useState<Record<string, string>>({})
  const [hasMore, setHasMore] = useState(true)
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)
  const [historyError, setHistoryError] = useState(false)

  const {
    data: conversations = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["conversations"],
    queryFn: chatService.fetchConversations,
  })

  useEffect(() => {
    const ids = new Set(conversations.flatMap((c) => c.participantIds ?? []))
    const missingIds = [...ids].filter(
      (id) => id !== currentUserId && !(id in userMap),
    )

    missingIds.forEach((id) => {
      userService
        .fetchUserById(id)
        .then((user) => {
          setUserMap((prev) => ({ ...prev, [id]: user.username }))
        })
        .catch((error) => {
          console.error("Unable to load chat participant", error)
          setUserMap((prev) => ({ ...prev, [id]: "User unknown" }))
        })
    })
  }, [conversations, currentUserId, userMap])

  useEffect(() => {
    if (activeConversationId === null) return

    let cancelled = false
    setHasMore(true)
    setIsLoadingHistory(true)
    setHistoryError(false)

    chatService
      .fetchMessages(activeConversationId)
      .then((history) => {
        if (!cancelled) setMessages(activeConversationId, history)
      })
      .catch((error) => {
        console.error("Unable to load message history", error)
        if (!cancelled) setHistoryError(true)
      })
      .finally(() => {
        if (!cancelled) setIsLoadingHistory(false)
      })

    return () => {
      cancelled = true
    }
  }, [activeConversationId, setMessages])

  const conversationLabel = (participantIds: string[] = []) => {
    const names = participantIds
      .filter((id) => id !== currentUserId)
      .map((id) => userMap[id] ?? "Loading…")
    return names.length > 0 ? names.join(", ") : "Empty conversation"
  }

  const loadOlder = async () => {
    if (activeConversationId === null || isLoadingHistory) return

    const current = messages[activeConversationId] ?? []
    const oldest = current[0]
    if (!oldest) {
      setHasMore(false)
      return
    }

    try {
      const older = await chatService.fetchMessages(activeConversationId, oldest.id)
      prependMessages(activeConversationId, older)
      if (older.length < 30) setHasMore(false)
    } catch (error) {
      console.error("Unable to load older messages", error)
    }
  }

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  )
  const activeLabel = conversationLabel(activeConversation?.participantIds ?? [])
  const activeMessages = activeConversationId
    ? messages[activeConversationId] ?? []
    : []

  return (
    <section className="flex h-full min-h-0 flex-col gap-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MessageCircle className="size-4" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.12em]">
              Communication
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Messages
          </h1>
          <p className="text-sm text-muted-foreground">
            Keep in touch with your friends and community.
          </p>
        </div>
        {!isError && !isPending && (
          <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1">
            <Users className="size-3.5" />
            {conversations.length} {conversations.length === 1 ? "conversation" : "conversations"}
          </Badge>
        )}
      </header>

      <Card className="flex min-h-0 flex-1 overflow-hidden rounded-xl border shadow-sm">
        {isError ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <MessagesSquare className="size-5" />
            </div>
            <div className="space-y-1">
              <p className="font-medium">Unable to load your conversations</p>
              <p className="text-sm text-muted-foreground">
                Check your connection and try again.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refetch()}
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : isPending ? (
          <div className="flex min-h-0 flex-1">
            <aside className="hidden w-80 shrink-0 border-r p-4 md:block">
              <Skeleton className="mb-4 h-10 w-full" />
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 py-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-2/3" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </aside>
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1">
            <aside className="flex w-full min-h-0 flex-col border-r md:w-80 md:shrink-0">
              <div className="border-b px-4 py-4">
                <div className="mb-1 flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Your conversations</h2>
                  <span className="text-xs text-muted-foreground">
                    {conversations.length}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Select a thread to start chatting.
                </p>
              </div>
              <div className="min-h-0 flex-1">
                <ConversationList
                  conversations={conversations}
                  activeId={activeConversationId}
                  onSelect={setActiveConversation}
                  getLabel={conversationLabel}
                />
              </div>
            </aside>

            <main className="hidden min-w-0 flex-1 flex-col md:flex">
              {activeConversationId ? (
                <>
                  <div className="flex min-h-17 shrink-0 items-center justify-between gap-3 border-b px-5 sm:px-6">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="size-10 shrink-0 ring-2 ring-background">
                        <AvatarFallback
                          className={`text-xs font-semibold text-white ${avatarColor(activeLabel)}`}
                        >
                          {initials(activeLabel)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold">
                          {activeLabel}
                        </h2>
                        <p className="mt-0! text-xs text-muted-foreground">
                          Conversation
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="hidden gap-1.5 sm:flex">
                      <Sparkles className="size-3.5" />
                      Private chat
                    </Badge>
                  </div>

                  {historyError ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
                      <p className="text-sm font-medium">Messages could not be loaded</p>
                      <p className="text-xs text-muted-foreground">
                        Select this conversation again to retry.
                      </p>
                    </div>
                  ) : (
                    <MessageThread
                      messages={activeMessages}
                      currentUserId={currentUserId}
                      hasMore={hasMore}
                      onLoadOlder={loadOlder}
                    />
                  )}

                  <div className="shrink-0 border-t bg-background/80 px-3 py-3 sm:px-5">
                    <MessageInput
                      placeholder={`Message ${activeLabel}…`}
                      onSend={(content) => sendMessage(activeConversationId, content)}
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                  <div className="flex size-16 items-center justify-center rounded-2xl border bg-muted/40 text-muted-foreground">
                    <MessagesSquare className="size-7" strokeWidth={1.5} />
                  </div>
                  <div className="max-w-sm space-y-1.5">
                    <h2 className="text-base font-semibold">Your messages, all in one place</h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Choose a conversation from the sidebar to read messages and reply.
                      You can also start a new conversation from your friends list.
                    </p>
                  </div>
                </div>
              )}
            </main>
          </div>
        )}
      </Card>
    </section>
  )
}