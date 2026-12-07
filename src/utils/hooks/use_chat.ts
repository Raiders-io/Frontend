import { useCallback, useEffect, useRef } from 'react'
import { socket } from '@/utils/lib/socket'
import { useChatStore } from '@/utils/stores/chat_store'
import { useAuthStore } from '@/utils/stores/auth_store'
import type { Message } from '@/utils/types/chat'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { conversationsQueryKey } from '@/services/chat_service'
import { changePageChat } from '@/utils/router/changePage'

/**
 * Owns the socket connection and its incoming-event listeners.
 * Mount once, at app level (RootLayout), so events are handled on every page.
 */
export function useChatSocket() {
  const token = useAuthStore((s) => s.token)
  const queryClient = useQueryClient()
  const addMessage = useChatStore((s) => s.addMessage)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const wasDisconnectedRef = useRef(false)

  useEffect(() => {
    if (!token) {
      socket.disconnect()
      return
    }

    socket.auth = { token }
    socket.connect()

    // A conversation is only created from "message a friend", so open it right away.
    const onCreated = ({ conversationId }: { conversationId: number }) => {
      socket.emit('conversation:join', { conversationId })
      queryClient.invalidateQueries({ queryKey: conversationsQueryKey })
      setActiveConversation(conversationId)
      changePageChat()
    }
    const onReceived = (message: Message) => addMessage(message)
    const onError = ({ message }: { message: string }) => toast.error(message)

    const onDisconnect = () => {
      wasDisconnectedRef.current = true
      toast.error('Connection lost', { id: 'socket-status' })
    }

    const onConnect = () => {
      if (!wasDisconnectedRef.current) return
      wasDisconnectedRef.current = false
      toast.success('Reconnected', { id: 'socket-status' })
    }

    socket.on('conversation:created', onCreated)
    socket.on('message:received', onReceived)
    socket.on('error', onError)
    socket.on('disconnect', onDisconnect)
    socket.on('connect', onConnect)

    return () => {
      socket.off("conversation:created", onCreated)
      socket.off("message:received", onReceived)
      socket.off("error", onError)
	  socket.off("disconnect", onDisconnect)
      socket.off("connect", onConnect)
      socket.disconnect()
    }
  }, [token, addMessage, queryClient, setActiveConversation])
}

/** Emit-only actions. Incoming events are handled by useChatSocket. */
export function useChat() {
  const createConversation = useCallback(
    (participantIds: string[]) =>
      socket.emit('conversation:create', { participantIds }),
    [],
  )

  const joinConversation = useCallback(
    (conversationId: number) =>
      socket.emit('conversation:join', { conversationId }),
    [],
  )

  const sendMessage = useCallback(
    (conversationId: number, content: string) =>
      socket.emit('message:send', { conversationId, content }),
    [],
  )

  return { createConversation, joinConversation, sendMessage }
}
