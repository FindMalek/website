"use client"

import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
} from "react"
import dynamic from "next/dynamic"
import type { ChatEngineValue } from "@/providers/chat-engine"
import { useChatSession } from "@/providers/chat-provider"
import type { UIMessage } from "ai"
import { ArrowDownIcon } from "lucide-react"

import { CHAT_GREETING, CHAT_GREETING_ID } from "@/config/consts"
import { getChatActivityLabel } from "@/lib/chatbot-activity"
import { reportError } from "@/lib/report-error"
import { cn, getMessageText } from "@/lib/utils"

import { ChatActivityStatus } from "@/components/app/chat-activity-status"
import { ContactSuggestedPrompts } from "@/components/app/contact-suggeted-prompts"
import { Icons } from "@/components/shared/icons"

type ChatMessageComponent = ComponentType<{
  message: UIMessage
  isStreaming?: boolean
}>

// The transcript renderer pulls in markdown, code highlighting and math, so
// it only loads once someone shows intent to chat. If its chunk fails, the
// transcript falls back to plain text instead of taking the page down.
let chatMessagePromise: Promise<ChatMessageComponent> | null = null
export const loadChatMessage = () =>
  (chatMessagePromise ??= import("@/components/app/contact-chat-message").then(
    (m) => m.ContactChatMessage,
    (error) => {
      reportError(error, "chat-message-load")
      return PlainChatMessage
    }
  ))

function PlainChatMessage({ message }: { message: UIMessage }) {
  return (
    <p
      className={cn(
        "whitespace-pre-wrap text-sm",
        message.role === "user" && "text-muted-foreground text-right"
      )}
    >
      {getMessageText(message)}
    </p>
  )
}
const ContactChatMessage = dynamic(loadChatMessage, { ssr: false })

type Message = ChatEngineValue["messages"][number]

const NO_MESSAGES: Message[] = []
const AT_BOTTOM_THRESHOLD = 24

const selectMessages = (chat: ChatEngineValue | null) =>
  chat?.messages ?? NO_MESSAGES
const selectStatus = (chat: ChatEngineValue | null) => chat?.status

// A finished message keeps its identity while the next one streams, so only
// the row that is streaming re-renders.
const TranscriptRow = memo(function TranscriptRow({
  message,
  isStreaming,
}: {
  message: Message
  isStreaming: boolean
}) {
  return (
    <div data-message-id={message.id}>
      <ContactChatMessage message={message} isStreaming={isStreaming} />
    </div>
  )
})

const ActivityStatus = memo(ChatActivityStatus)

const Greeting = memo(function Greeting({
  showSuggestions,
  onSuggestionClick,
}: {
  showSuggestions: boolean
  onSuggestionClick: (suggestion: string) => void
}) {
  return (
    <div className="mb-4 flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="bg-primary text-primary-foreground hidden h-8 w-8 shrink-0 select-none items-center justify-center rounded-md border shadow md:flex">
          <Icons.logo className="aspect-square size-8 rounded-md object-cover" />
        </div>
        <p className="max-w-[85%] text-sm">{CHAT_GREETING}</p>
      </div>
      {showSuggestions && (
        <div className="md:pl-11">
          <ContactSuggestedPrompts onSuggestionClick={onSuggestionClick} />
        </div>
      )}
    </div>
  )
})

// The only part of the dock that reads the messages, so a streamed token
// re-renders this list and the streaming row, not the dock around it.
export function ChatTranscript({
  queued,
  isCancelling,
  onSuggestionClick,
}: {
  queued: boolean
  isCancelling: boolean
  onSuggestionClick: (suggestion: string) => void
}) {
  const messages = useChatSession(selectMessages)
  const status = useChatSession(selectStatus)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const lastScrolledId = useRef<string | null>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)

  const isLoading = queued || status === "submitted" || status === "streaming"
  const activityLabel = getChatActivityLabel(
    messages,
    status ?? (queued ? "submitted" : "ready"),
    isCancelling
  )
  const transcript = messages.filter(
    (message) => message.id !== CHAT_GREETING_ID
  )
  const hasConversation = transcript.some((message) => message.role === "user")

  const checkIsAtBottom = () => {
    const el = scrollAreaRef.current
    if (!el) return
    setIsAtBottom(
      el.scrollHeight - el.scrollTop - el.clientHeight < AT_BOTTOM_THRESHOLD
    )
  }

  // Opening shows where the conversation left off, not its first message.
  useLayoutEffect(() => {
    const el = scrollAreaRef.current
    if (el) el.scrollTop = el.scrollHeight
    lastScrolledId.current = messages.at(-1)?.id ?? null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // A new message scrolls to its start, so a long reply reads from the top.
  useEffect(() => {
    const id = messages.at(-1)?.id
    if (!id || id === lastScrolledId.current) return
    lastScrolledId.current = id
    scrollAreaRef.current
      ?.querySelector(`[data-message-id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [messages])

  useEffect(checkIsAtBottom, [messages, isLoading, isCancelling])

  return (
    <>
      <div
        ref={scrollAreaRef}
        onScroll={checkIsAtBottom}
        aria-live="polite"
        aria-busy={isLoading}
        className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-4"
      >
        <Greeting
          showSuggestions={!hasConversation && !queued}
          onSuggestionClick={onSuggestionClick}
        />
        {transcript.map((message) => (
          <TranscriptRow
            key={message.id}
            message={message}
            isStreaming={
              status === "streaming" && message.id === messages.at(-1)?.id
            }
          />
        ))}
        <ActivityStatus label={activityLabel} />
      </div>

      {!isAtBottom && (
        <button
          type="button"
          onClick={() =>
            scrollAreaRef.current?.scrollTo({
              top: scrollAreaRef.current.scrollHeight,
              behavior: "smooth",
            })
          }
          aria-label="Scroll to bottom"
          className="bg-background absolute bottom-3 left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-full border shadow-md"
        >
          <ArrowDownIcon className="size-4" />
        </button>
      )}
    </>
  )
}
