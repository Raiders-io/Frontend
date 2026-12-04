import api from "@/utils/lib/axios"
import type { Conversation, Message } from "@/utils/types/chat"

export const conversationsQueryKey = ["conversations"] as const

export const chatService = {
  fetchConversations: async (): Promise<Conversation[]> => {
    const { data } = await api.get<{ data: Conversation[] }>(
      "/api/messaging/conversations",
    )
    return data.data
  },

  fetchMessages: async (conversationId: number): Promise<Message[]> => {
    const { data } = await api.get<{ data: Message[] }>(
      `/api/messaging/conversations/${conversationId}/messages`,
    )
    return data.data
  },
}
