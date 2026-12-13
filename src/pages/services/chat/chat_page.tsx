import { useEffect, useState } from "react"
import { MessagesSquare } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { useChat } from "@/utils/hooks/use_chat"
import { useChatStore } from "@/utils/stores/chat_store"
import { useAuthStore } from "@/utils/stores/auth_store"
import { chatService, conversationsQueryKey } from "@/services/chat_service"
import { ConversationList } from "./conversation_list"
import { MessageThread } from "./message_thread"
import { MessageInput } from "./message_input"
import { userService } from "@/services/user/user_service"
import { changePageUser } from "@/utils/router/changePage"
import { UserAvatar } from "@/components/user/UserAvatar"
import { UserAvatarButton } from "@/components/user/UserAvatarButton"
import type { PublicProfile } from "@/utils/types/user"

export default function ChatPage() {
  const { sendMessage } = useChat()
  const currentUserId = useAuthStore((s) => s.user?.id ?? "")
  const messages = useChatStore((s) => s.messages)
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const setMessages = useChatStore((s) => s.setMessages)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const [userMap, setUserMap] = useState<Record<string, PublicProfile>>({})
  const prependMessages = useChatStore((s) => s.prependMessages)
  const [hasMore, setHasMore] = useState(true)

  const { data: conversations = [], isError } = useQuery({
    queryKey: conversationsQueryKey,
    queryFn: chatService.fetchConversations,
  })

  useEffect(() => {
    const ids = new Set(conversations.flatMap((c) => c.participantIds ?? []))
    for (const id of ids) {
      if (id === currentUserId || id in userMap) continue
      userService
        .fetchUserById(id)
        .then((user) => setUserMap((prev) => ({ ...prev, [id]: user })))
        .catch(console.error)
    }
  }, [conversations])

  useEffect(() => {
    if (activeConversationId === null) return
    setHasMore(true)
    chatService
      .fetchMessages(activeConversationId)
      .then((history) => setMessages(activeConversationId, history))
      .catch(console.error)
  }, [activeConversationId])

  const conversationLabel = (participantIds: string[] = []): string => {
    const names = participantIds
      .filter((id) => id !== currentUserId)
      .map((id) => userMap[id]?.username ?? "User unknown")
    return names.length > 0 ? names.join(", ") : "Empty conversation"
  }

  const conversationUser = (
    participantIds: string[] = [],
  ): PublicProfile | undefined => {
    const otherUserId = participantIds.find((id) => id !== currentUserId)
    return otherUserId ? userMap[otherUserId] : undefined
  }

  const loadOlder = async () => {
    if (activeConversationId === null) return
    const current = messages[activeConversationId] ?? []
    const oldest = current[0]
    if (!oldest) return
    const older = await chatService.fetchMessages(
      activeConversationId,
      oldest.id,
    )
    prependMessages(activeConversationId, older)
    if (older.length < 30) setHasMore(false)
  }

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId,
  )
  const activeLabel = conversationLabel(
    activeConversation?.participantIds ?? [],
  )
  const otherUser = conversationUser(activeConversation?.participantIds ?? [])
  const activeMessages = activeConversationId
    ? (messages[activeConversationId] ?? [])
    : []

  return isError ? (
    <div className="flex h-full items-center justify-center">
      <p className="text-sm text-destructive">Error loading conversations</p>
    </div>
  ) : (
    <div className="flex h-[calc(100dvh-73px)] flex-col">
      <div className="flex min-h-0 flex-1">
        <ConversationList
          conversations={conversations}
          activeId={activeConversationId}
          onSelect={setActiveConversation}
          getLabel={conversationLabel}
          getUser={conversationUser}
        />
        <main className="flex min-w-0 flex-1 flex-col">
          {activeConversationId ? (
            <>
              <header className="flex h-14 shrink-0 items-center gap-3 border-b px-6">
                {otherUser ? (
                  <UserAvatarButton
                    label={`View ${otherUser.username}'s profile`}
                    onClick={() => changePageUser(otherUser.id)}
                    className="shrink-0"
                  >
                    <UserAvatar
                      user={otherUser}
                      className="size-8"
                      fallbackClassName="text-xs"
                    />
                  </UserAvatarButton>
                ) : (
                  <div className="size-8 shrink-0 rounded-full bg-muted" />
                )}
                <div className="min-w-0 [&>p]:mt-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {activeLabel}
                  </p>
                </div>
              </header>

              <MessageThread
                messages={activeMessages}
                currentUserId={currentUserId}
                hasMore={hasMore}
                onLoadOlder={loadOlder}
              />
              <MessageInput
                placeholder={`Write to ${activeLabel}…`}
                onSend={(content) => sendMessage(activeConversationId, content)}
              />
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6">
              <MessagesSquare
                className="size-9 text-muted-foreground/30"
                strokeWidth={1.25}
              />
              <p className="text-sm font-medium text-foreground">
                No conversation opened
              </p>
              <p className="max-w-xs text-center text-sm text-muted-foreground">
                Select a conversation to the left, or start one from your
                friends list
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
