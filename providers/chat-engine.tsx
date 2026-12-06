"use client"

import { memo, useEffect, useRef } from "react"

import { PageContext } from "@/types"

import { emitChatActivity } from "@/lib/chat-activity"
import type { Store } from "@/lib/store"
import {
  setGlobalChatContext,
  useChatWithTools,
} from "@/hooks/use-chat-with-tools"

export type ChatEngineValue = ReturnType<typeof useChatWithTools>

type ChatMessage = ChatEngineValue["messages"][number]

export interface ChatEngineProps {
  pageContext: PageContext
  session: Store<ChatEngineValue | null>
  onReady: () => void
  onMessageAdded: () => void
  takeQueued: () => string | null
}

const REPLY_CHUNK_INTERVAL = 60

function replyTextLength(message: ChatMessage | undefined): number {
  if (message?.role !== "assistant") return 0
  return message.parts.reduce(
    (total, part) => total + (part.type === "text" ? part.text.length : 0),
    0
  )
}

// Loaded on first intent by ChatProvider, so the AI SDK stays out of every
// page's first load. It renders nothing: it publishes the chat to the
// session store, where each component reads only the slice it shows, so a
// streamed token re-renders the transcript and nothing else.
export const ChatEngine = memo(function ChatEngine({
  pageContext,
  session,
  onReady,
  onMessageAdded,
  takeQueued,
}: ChatEngineProps) {
  const chat = useChatWithTools(pageContext)
  const previousMessageCount = useRef(chat.messages.length)

  useEffect(() => {
    setGlobalChatContext(chat)
    session.set(chat)
  })

  useEffect(() => {
    onReady()
    return () => session.set(null)
  }, [onReady, session])

  // A message sent before this module arrived goes out once it's here.
  useEffect(() => {
    const text = takeQueued()
    if (!text) return
    emitChatActivity({ type: "submit", text })
    chat.send(text)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Open the transcript when a question goes out. The reply arriving doesn't
  // reopen it, so closing the chat sticks until the next send.
  useEffect(() => {
    const added = chat.messages.length > previousMessageCount.current
    previousMessageCount.current = chat.messages.length
    if (added && chat.messages.at(-1)?.role === "user") onMessageAdded()
  }, [chat.messages, onMessageAdded])

  const replyRef = useRef({
    id: "",
    length: 0,
    streaming: false,
    loading: false,
    lastChunkAt: 0,
  })

  useEffect(() => {
    const reply = replyRef.current
    const lastMessage = chat.messages[chat.messages.length - 1]
    const length = replyTextLength(lastMessage)
    if (lastMessage && lastMessage.id !== reply.id) {
      reply.id = lastMessage.id
      reply.length = 0
    }

    if (chat.isLoading && length > reply.length) {
      if (!reply.streaming) {
        reply.streaming = true
        emitChatActivity({ type: "reply-start" })
      }
      const now = performance.now()
      if (now - reply.lastChunkAt >= REPLY_CHUNK_INTERVAL) {
        reply.lastChunkAt = now
        emitChatActivity({ type: "reply-chunk" })
      }
    }
    if (reply.loading && !chat.isLoading) {
      reply.streaming = false
      emitChatActivity({ type: "reply-end" })
    }

    reply.length = length
    reply.loading = chat.isLoading
  }, [chat.messages, chat.isLoading])

  return null
})
