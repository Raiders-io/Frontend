import { useCallback } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { chatService, conversationsQueryKey } from "@/services/chat_service"
import { useAuthStore } from "@/utils/stores/auth_store"
import { useChatStore } from "@/utils/stores/chat_store"
import { useChat } from "@/utils/hooks/use_chat"
import { changePageChat } from "@/utils/router/changePage"
import type { PublicProfile } from "@/utils/types/user"

/**
 * Returns a handler that opens a 1:1 conversation with a friend.
 * Reuses an existing conversation when one is cached, otherwise asks the server
 * to create one (the socket listener then opens it on /chat).
 */
export function useMessageFriend() {
  const queryClient = useQueryClient()
  const currentUserId = useAuthStore((s) => s.user?.id)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const { createConversation, joinConversation } = useChat()

  return useCallback(
    async (friend: PublicProfile) => {
      if (!currentUserId) return

      try {
        const conversations = await queryClient.query({
          queryKey: conversationsQueryKey,
          queryFn: chatService.fetchConversations,
          staleTime: 30_000,
        })

        const existing = conversations.find((c) => {
          const ids = c.participantIds ?? []
          return ids.length === 2 && ids.includes(friend.id)
        })

        if (existing) {
          joinConversation(existing.id)
          setActiveConversation(existing.id)
          changePageChat()
          return
        }

        createConversation([friend.id])
      } catch {
        toast.error("Couldn't open the conversation")
      }
    },
    [
      currentUserId,
      queryClient,
      setActiveConversation,
      createConversation,
      joinConversation,
    ],
  )
}
