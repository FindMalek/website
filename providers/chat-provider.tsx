"use client"

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react"
import { usePathname } from "next/navigation"
import type { ChatEngineProps, ChatEngineValue } from "@/providers/chat-engine"

import { PageContext } from "@/types"

import { HOME_SECTION_IDS, MAX_MESSAGE_LENGTH } from "@/config/consts"
import { emitChatActivity } from "@/lib/chat-activity"
import { reportError } from "@/lib/report-error"
import { useActiveSection } from "@/hooks/use-active-section"

type DockState = "idle" | "docked"

export type ChatEngineStatus = "idle" | "loading" | "ready" | "failed"

interface ChatDockContextValue {
  /** Null until the chat engine has loaded. */
  chat: ChatEngineValue | null
  engine: ChatEngineStatus
  /** Starts loading the chat engine; safe to call on every hover. */
  loadEngine: () => void
  dockState: DockState
  openChat: () => void
  closeChat: () => void
  /** Pre-fills the input as a draft without sending it. */
  seedInput: (text: string) => void
  input: string
  setInput: (text: string) => void
  /** Sends now, or once the engine has loaded. */
  send: (text: string) => void
  /** A send is waiting for the engine. */
  queued: boolean
}

const ChatDockContext = createContext<ChatDockContextValue | null>(null)

export function useChatDock() {
  const ctx = useContext(ChatDockContext)
  if (!ctx) {
    throw new Error("useChatDock must be used within a ChatProvider")
  }
  return ctx
}

let enginePromise: Promise<ComponentType<ChatEngineProps>> | null = null

function importEngine() {
  enginePromise ??= import("@/providers/chat-engine").then(
    (m) => m.ChatEngine,
    (error) => {
      enginePromise = null
      throw error
    }
  )
  return enginePromise
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const activeSection = useActiveSection(HOME_SECTION_IDS)

  const pageContext = useMemo<PageContext>(() => {
    const slugMatch = pathname.match(/^\/(?:work|projects|blog)\/(.+)$/)
    return {
      route: pathname,
      section: activeSection,
      slug: slugMatch?.[1],
    }
  }, [pathname, activeSection])

  const [Engine, setEngine] = useState<ComponentType<ChatEngineProps> | null>(
    null
  )
  const [chat, setChat] = useState<ChatEngineValue | null>(null)
  const [requested, setRequested] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [dockState, setDockState] = useState<DockState>("idle")
  const [input, setInput] = useState("")
  const [queued, setQueued] = useState(false)
  const queuedText = useRef<string | null>(null)
  const loading = useRef(false)

  const engine: ChatEngineStatus = chat
    ? "ready"
    : loadFailed
      ? "failed"
      : requested
        ? "loading"
        : "idle"

  const loadEngine = useCallback(() => {
    if (loading.current) return
    loading.current = true
    setRequested(true)
    setLoadFailed(false)
    importEngine().then(
      (component) => setEngine(() => component),
      (error) => {
        loading.current = false
        setRequested(false)
        queuedText.current = null
        setQueued(false)
        setLoadFailed(true)
        reportError(error, "chat-engine-load")
      }
    )
  }, [])

  const send = useCallback(
    (text: string) => {
      if (chat) {
        emitChatActivity({ type: "submit", text })
        chat.send(text)
        setInput("")
        return
      }
      queuedText.current = text
      setQueued(true)
      loadEngine()
    },
    [chat, loadEngine]
  )

  const takeQueued = useCallback(() => {
    const text = queuedText.current
    queuedText.current = null
    if (text !== null) {
      setInput("")
      setQueued(false)
    }
    return text
  }, [])

  const openChat = useCallback(() => {
    loadEngine()
    setDockState("docked")
  }, [loadEngine])
  const closeChat = useCallback(() => setDockState("idle"), [])

  const seedInput = useCallback(
    (text: string) => {
      setInput(text.slice(0, MAX_MESSAGE_LENGTH))
      openChat()
    },
    [openChat]
  )

  const value = useMemo<ChatDockContextValue>(
    () => ({
      chat,
      engine,
      loadEngine,
      dockState,
      openChat,
      closeChat,
      seedInput,
      input,
      setInput,
      send,
      queued,
    }),
    [
      chat,
      engine,
      loadEngine,
      dockState,
      openChat,
      closeChat,
      seedInput,
      input,
      send,
      queued,
    ]
  )

  return (
    <ChatDockContext.Provider value={value}>
      {children}
      {Engine && (
        <Engine
          pageContext={pageContext}
          onChange={setChat}
          onMessageAdded={openChat}
          takeQueued={takeQueued}
        />
      )}
    </ChatDockContext.Provider>
  )
}
