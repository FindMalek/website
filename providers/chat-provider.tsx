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
import { createStore, useStore, type Store } from "@/lib/store"
import { useActiveSection } from "@/hooks/use-active-section"

type DockState = "idle" | "docked"

export type ChatEngineStatus = "idle" | "loading" | "ready" | "failed"

// Stable for the life of the page, so reading it never re-renders.
interface ChatActions {
  /** Starts loading the chat engine; safe to call on every hover. */
  loadEngine: () => void
  openChat: () => void
  closeChat: () => void
  /** Pre-fills the input as a draft without sending it. */
  seedInput: (text: string) => void
  /** Sends now, or once the engine has loaded. */
  send: (text: string) => void
  /** The draft in the input. Only the input subscribes to it. */
  draft: Store<string>
  /** The live chat, null until the engine has loaded. */
  session: Store<ChatEngineValue | null>
}

// Changes a few times per visit, never per token or keystroke.
interface ChatDockState {
  engine: ChatEngineStatus
  dockState: DockState
  /** A send is waiting for the engine. */
  queued: boolean
}

const ChatActionsContext = createContext<ChatActions | null>(null)
const ChatDockStateContext = createContext<ChatDockState | null>(null)

export function useChatActions() {
  const ctx = useContext(ChatActionsContext)
  if (!ctx) throw new Error("useChatActions must be used within a ChatProvider")
  return ctx
}

export function useChatDockState() {
  const ctx = useContext(ChatDockStateContext)
  if (!ctx) {
    throw new Error("useChatDockState must be used within a ChatProvider")
  }
  return ctx
}

/** Reads one slice of the live chat; re-renders only when that slice changes. */
export function useChatSession<S>(select: (chat: ChatEngineValue | null) => S) {
  return useStore(useChatActions().session, select)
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

  const [draft] = useState(() => createStore(""))
  const [session] = useState(() => createStore<ChatEngineValue | null>(null))
  const [Engine, setEngine] = useState<ComponentType<ChatEngineProps> | null>(
    null
  )
  const [ready, setReady] = useState(false)
  const [requested, setRequested] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const [dockState, setDockState] = useState<DockState>("idle")
  const [queued, setQueued] = useState(false)
  const queuedText = useRef<string | null>(null)
  const loading = useRef(false)

  const engine: ChatEngineStatus = ready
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
      const chat = session.get()
      if (chat) {
        emitChatActivity({ type: "submit", text })
        chat.send(text)
        draft.set("")
        return
      }
      queuedText.current = text
      setQueued(true)
      loadEngine()
    },
    [session, draft, loadEngine]
  )

  const takeQueued = useCallback(() => {
    const text = queuedText.current
    queuedText.current = null
    if (text !== null) {
      draft.set("")
      setQueued(false)
    }
    return text
  }, [draft])

  const onReady = useCallback(() => setReady(true), [])

  const openChat = useCallback(() => {
    loadEngine()
    setDockState("docked")
  }, [loadEngine])
  const closeChat = useCallback(() => setDockState("idle"), [])

  const seedInput = useCallback(
    (text: string) => {
      draft.set(text.slice(0, MAX_MESSAGE_LENGTH))
      openChat()
    },
    [draft, openChat]
  )

  const actions = useMemo<ChatActions>(
    () => ({
      loadEngine,
      openChat,
      closeChat,
      seedInput,
      send,
      draft,
      session,
    }),
    [loadEngine, openChat, closeChat, seedInput, send, draft, session]
  )
  const state = useMemo<ChatDockState>(
    () => ({ engine, dockState, queued }),
    [engine, dockState, queued]
  )

  return (
    <ChatActionsContext.Provider value={actions}>
      <ChatDockStateContext.Provider value={state}>
        {children}
        {Engine && (
          <Engine
            pageContext={pageContext}
            session={session}
            onReady={onReady}
            onMessageAdded={openChat}
            takeQueued={takeQueued}
          />
        )}
      </ChatDockStateContext.Provider>
    </ChatActionsContext.Provider>
  )
}
