"use client"

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ChatEngineValue } from "@/providers/chat-engine"
import {
  useChatActions,
  useChatDockState,
  useChatSession,
} from "@/providers/chat-provider"
import {
  ArrowUpIcon,
  XIcon as CloseIcon,
  CornerDownLeftIcon,
  FileTextIcon,
  FolderIcon,
  MailIcon,
  MessagesSquareIcon,
  SquareIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { MAX_MESSAGE_LENGTH, MAX_MESSAGES_ALLOWED } from "@/config/consts"
import { CV_URL } from "@/config/links"
import { siteConfig } from "@/config/site"
import { emitChatActivity } from "@/lib/chat-activity"
import { chatErrorKind, chatErrorMessage } from "@/lib/chat-error"
import { useStore, type Store } from "@/lib/store"
import { cn } from "@/lib/utils"

import { ContactChatBotErrorMessage } from "@/components/app/contact-chat-bot-error-message"
import { AskOrb } from "@/components/site/ask-orb"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/site/brand-icons"
import {
  ChatTranscript,
  loadChatMessage,
} from "@/components/site/chat-transcript"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const ENGINE_FAILED =
  "Couldn't load the chat. Check your connection and try again."

const SPRING = { type: "spring", bounce: 0.16, duration: 0.5 } as const

const LINKS = [
  { label: "Archive", href: "/archive", Icon: FolderIcon, internal: true },
  { label: "Email", href: `mailto:${siteConfig.author.email}`, Icon: MailIcon },
  { label: "X", href: siteConfig.links.twitter, Icon: XIcon },
  { label: "LinkedIn", href: siteConfig.links.linkedin, Icon: LinkedInIcon },
  { label: "GitHub", href: siteConfig.links.github, Icon: GitHubIcon },
  { label: "CV", href: CV_URL, Icon: FileTextIcon },
] as const

function DockLink({ link }: { link: (typeof LINKS)[number] }) {
  const className =
    "group/link text-muted-foreground hover:text-foreground hover:bg-foreground/8 relative grid size-8 place-items-center rounded-full transition-colors after:absolute after:-inset-x-[3px] after:-inset-y-1.5 sm:size-9"
  const content = (
    <>
      <link.Icon className="size-4" />
      <span className="bg-foreground text-background pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md px-2 py-1 text-[0.6875rem] font-medium opacity-0 transition-all group-hover/link:translate-y-0 group-hover/link:opacity-100 group-focus-visible/link:translate-y-0 group-focus-visible/link:opacity-100">
        {link.label}
      </span>
    </>
  )
  if ("internal" in link) {
    return (
      <Link
        href={link.href}
        aria-label={link.label}
        className={className}
        data-umami-event="dock-click"
        data-umami-event-target={link.label}
      >
        {content}
      </Link>
    )
  }
  return (
    <a
      href={link.href}
      aria-label={link.label}
      className={className}
      data-umami-event="contact-click"
      data-umami-event-target={link.label}
      data-umami-event-from="dock"
      {...(link.href.startsWith("http")
        ? { target: "_blank", rel: "noreferrer" }
        : {})}
    >
      {content}
    </a>
  )
}

function useScrolledPast(offset: number) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const update = () => setPast(window.scrollY > offset)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [offset])
  return past
}

// True while someone is typing in the message box or another form that sits
// in the strip the dock covers, so the dock steps aside instead of floating
// over the field. At rest the dock stays put, so "Ask me" is always there.
// Only the focused form is watched, so forms that mount late count too.
function useFormUnderDock(dockRef: React.RefObject<HTMLElement | null>) {
  const pathname = usePathname()
  const [covered, setCovered] = useState(false)
  useEffect(() => {
    let watched: Element | null = null
    let observer: IntersectionObserver | undefined
    const stop = () => {
      observer?.disconnect()
      observer = undefined
      watched = null
      setCovered(false)
    }
    const watch = (target: Element) => {
      observer?.disconnect()
      watched = target
      // The bar plus the space under it, whatever is open above it.
      const dock = dockRef.current
      const bar = dock?.querySelector<HTMLElement>("[data-dock-bar]")
      if (!dock || !bar) return
      const strip =
        bar.offsetHeight + parseFloat(getComputedStyle(dock).paddingBottom)
      observer = new IntersectionObserver(
        ([entry]) => setCovered(entry.isIntersecting),
        {
          rootMargin: `-${Math.max(0, window.innerHeight - strip)}px 0px 0px 0px`,
        }
      )
      observer.observe(target)
    }
    const formOf = (el: EventTarget | null) =>
      el instanceof Element
        ? el.closest("main [data-message-box], main form")
        : null
    const onFocusIn = (e: FocusEvent) => {
      const target = formOf(e.target)
      if (!target) stop()
      else if (target !== watched) watch(target)
    }
    // Moving between fields fires focusout then focusin; only a blur to
    // nothing ends the watch, so the dock doesn't flicker in between.
    const onFocusOut = (e: FocusEvent) => {
      if (!e.relatedTarget) stop()
    }
    const onResize = () => {
      if (watched) watch(watched)
    }
    const focused = formOf(document.activeElement)
    if (focused) watch(focused)
    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("focusout", onFocusOut)
    window.addEventListener("resize", onResize)
    return () => {
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("focusout", onFocusOut)
      window.removeEventListener("resize", onResize)
      stop()
    }
  }, [pathname, dockRef])
  return covered
}

const selectIsLoading = (chat: ChatEngineValue | null) =>
  chat?.isLoading ?? false
const selectError = (chat: ChatEngineValue | null) => chat?.error
const selectHasConversation = (chat: ChatEngineValue | null) =>
  !!chat?.messages.some((message) => message.role === "user")
const selectLimitReached = (chat: ChatEngineValue | null) =>
  (chat?.messages.length ?? 0) >= MAX_MESSAGES_ALLOWED
const selectHasText = (draft: string) => draft.trim() !== ""

// The only subscriber to the draft, so a keystroke re-renders this input
// and nothing else.
const DraftInput = memo(function DraftInput({
  draft,
  inputRef,
  readOnly,
  describedBy,
}: {
  draft: Store<string>
  inputRef: React.RefObject<HTMLTextAreaElement | null>
  readOnly: boolean
  describedBy: string
}) {
  const value = useStore(draft, (text) => text)
  return (
    <textarea
      ref={inputRef}
      value={value}
      onChange={(e) => {
        if (e.target.value.length !== value.length) {
          emitChatActivity({ type: "keystroke" })
        }
        draft.set(e.target.value)
      }}
      onFocus={() => emitChatActivity({ type: "focus" })}
      onBlur={() => emitChatActivity({ type: "blur" })}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault()
          // Only the Stop button interrupts a reply.
          if (readOnly) return
          e.currentTarget.form?.requestSubmit()
        }
      }}
      maxLength={MAX_MESSAGE_LENGTH}
      placeholder="Ask about my work, stack or projects"
      aria-label="Ask a question"
      aria-describedby={describedBy}
      readOnly={readOnly}
      rows={1}
      className="placeholder:text-muted-foreground field-sizing-content max-h-40 min-h-10 w-full flex-1 resize-none bg-transparent px-1 py-2.5 text-base outline-none sm:text-[0.9375rem]"
    />
  )
})

// Shows only near the limit, so below it a keystroke doesn't render this.
const DraftCounter = memo(function DraftCounter({
  draft,
}: {
  draft: Store<string>
}) {
  const length = useStore(draft, (text) =>
    text.length > MAX_MESSAGE_LENGTH - 200 ? text.length : 0
  )
  if (!length) return null
  return (
    <span className="text-faint-foreground shrink-0 self-center text-[0.6875rem] tabular-nums">
      {length}/{MAX_MESSAGE_LENGTH}
    </span>
  )
})

export function Dock() {
  const { closeChat, openChat, loadEngine, send, draft, session } =
    useChatActions()
  const { dockState, engine, queued } = useChatDockState()
  const isLoading = useChatSession(selectIsLoading) || queued
  const error = useChatSession(selectError)
  const hasConversation = useChatSession(selectHasConversation)
  const isMessageLimitReached = useChatSession(selectLimitReached)
  const hasText = useStore(draft, selectHasText)
  const reduceMotion = useReducedMotion()
  const showTop = useScrolledPast(700)

  const isOpen = dockState === "docked"
  const [composing, setComposing] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const mode: "links" | "compose" | "open" = isOpen
    ? "open"
    : composing
      ? "compose"
      : "links"

  const containerRef = useRef<HTMLElement>(null)
  const formUnderDock = useFormUnderDock(containerRef)
  const tucked = mode === "links" && formUnderDock
  const askRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const previousMode = useRef(mode)

  // Hover and focus only warm a load that hasn't failed; after a failure
  // only a click or Retry tries again.
  const preload = () => {
    if (engine !== "failed") loadEngine()
    void loadChatMessage()
  }

  const backToLinks = () => {
    closeChat()
    setComposing(false)
  }

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      draft.set(suggestion)
      inputRef.current?.focus()
    },
    [draft]
  )

  const startOver = () => {
    const chat = session.get()
    if (chat) draft.set(chat.startOver().slice(0, MAX_MESSAGE_LENGTH))
    inputRef.current?.focus()
  }

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isMessageLimitReached || isCancelling || queued) return

    // Sending while a reply streams stops it and cancels pending tool calls.
    const chat = session.get()
    if (chat?.isLoading) {
      setIsCancelling(true)
      chat.stop()
      chat.cancelToolCall()
      setTimeout(() => setIsCancelling(false), 500)
      return
    }

    const text = draft.get()
    if (text.trim()) send(text)
  }

  // Outside click or Escape steps back one level: open chat to the input,
  // the input to the links.
  useEffect(() => {
    if (mode === "links") return

    function handlePointerDown(e: PointerEvent) {
      if (containerRef.current?.contains(e.target as Node)) return
      if (mode === "open") {
        closeChat()
        setComposing(true)
      } else if (!draft.get().trim()) setComposing(false)
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape" || e.isComposing) return
      closeChat()
      setComposing(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [mode, closeChat, draft])

  // Whatever had focus outside the dock when the chat opened gets it back.
  useLayoutEffect(() => {
    if (!isOpen) return
    const active = document.activeElement
    if (
      active instanceof HTMLElement &&
      active !== document.body &&
      !containerRef.current?.contains(active)
    ) {
      openerRef.current = active
    }
  }, [isOpen])

  // Back to the links: focus goes back to the opener, or to "Ask me",
  // never the body.
  useEffect(() => {
    if (mode === "links" && previousMode.current !== "links") {
      const opener = openerRef.current
      openerRef.current = null
      if (opener?.isConnected) opener.focus({ preventScroll: true })
      else askRef.current?.focus({ preventScroll: true })
    }
    previousMode.current = mode
  }, [mode])

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !dialogRef.current) return
    const focusable = [
      ...dialogRef.current.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled]), textarea, input, [tabindex]:not([tabindex='-1'])"
      ),
    ].filter((el) => el.getClientRects().length > 0)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  // The open chat covers the page, so the page behind it leaves the tab order.
  useEffect(() => {
    if (!isOpen) return
    const behind = document.querySelectorAll<HTMLElement>(
      "body > header, main, footer, [data-site-nav], [data-skip-links]"
    )
    behind.forEach((el) => (el.inert = true))
    return () => behind.forEach((el) => (el.inert = false))
  }, [isOpen])

  // Opening the chat or the input puts the cursor in the input.
  useEffect(() => {
    if (mode === "links") return
    const id = setTimeout(() => inputRef.current?.focus(), 60)
    return () => clearTimeout(id)
  }, [mode])

  const transition = reduceMotion ? { duration: 0 } : SPRING

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="dock-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-background/40 fixed inset-0 z-40 backdrop-blur-[3px]"
          />
        )}
      </AnimatePresence>

      <aside
        ref={containerRef}
        id="dock"
        tabIndex={-1}
        aria-label="Chat and links"
        className={cn(
          "pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] outline-none transition-[translate,opacity] duration-300 motion-reduce:transition-none print:hidden",
          tucked && "translate-y-full opacity-0"
        )}
      >
        {/* Open, the whole chat is one modal dialog: transcript, errors and
            the input, so nothing it needs sits outside it. */}
        <div
          ref={dialogRef}
          role={isOpen ? "dialog" : undefined}
          aria-modal={isOpen || undefined}
          aria-label={isOpen ? "Ask about my work" : undefined}
          onKeyDown={isOpen ? trapTab : undefined}
          className="flex w-full flex-col items-center"
        >
          <AnimatePresence>
            {isOpen && (
              <motion.section
                key="dock-transcript"
                aria-label="Conversation"
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={transition}
                className="glass pointer-events-auto relative mb-2 flex max-h-[min(62vh,640px)] w-full max-w-[640px] flex-col overflow-hidden rounded-3xl shadow-2xl"
              >
                <div className="border-glass-border flex items-center justify-between border-b px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <AskOrb className="size-4" />
                    <span className="text-[0.8125rem] font-medium">
                      Ask about my work
                    </span>
                    <span className="text-faint-foreground text-[0.6875rem]">
                      AI · can be wrong
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={backToLinks}
                    aria-label="Close chat"
                    className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 grid size-7 place-items-center rounded-full transition-colors"
                  >
                    <CloseIcon className="size-3.5" />
                  </button>
                </div>

                <ChatTranscript
                  queued={queued}
                  isCancelling={isCancelling}
                  onSuggestionClick={handleSuggestionClick}
                />

                <ChatNotice
                  id="chat-notice-panel"
                  className="border-glass-border border-t px-4 py-2"
                />
              </motion.section>
            )}
          </AnimatePresence>

          {mode !== "links" && (engine === "failed" || error) && (
            <div className="mb-2 flex w-full justify-center [&>*]:pointer-events-auto">
              {engine === "failed" ? (
                <ContactChatBotErrorMessage
                  message={ENGINE_FAILED}
                  action={{ label: "Retry", onClick: loadEngine }}
                />
              ) : (
                <ContactChatBotErrorMessage
                  message={chatErrorMessage(error)}
                  action={
                    chatErrorKind(error) === "retry"
                      ? {
                          label: "Retry",
                          onClick: () => {
                            session.get()?.retry()
                            inputRef.current?.focus()
                          },
                        }
                      : chatErrorKind(error) === "invalid"
                        ? { label: "Start over", onClick: startOver }
                        : undefined
                  }
                />
              )}
            </div>
          )}

          <motion.div
            data-dock-bar
            layout
            transition={transition}
            style={{ borderRadius: 28 }}
            className={cn(
              "glass flex items-center shadow-[0_8px_32px_-12px_rgb(0_0_0/0.35)]",
              !tucked && "pointer-events-auto",
              mode === "links"
                ? "gap-1 p-1.5"
                : "focus-within:ring-signal/40 w-full max-w-[640px] gap-2 p-1.5 focus-within:ring-2"
            )}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {mode === "links" ? (
                <motion.div
                  key="links"
                  layout
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className="flex items-center gap-1.5 sm:gap-1"
                >
                  <button
                    ref={askRef}
                    type="button"
                    onPointerEnter={preload}
                    onFocus={preload}
                    onClick={() => {
                      emitChatActivity({ type: "focus" })
                      preload()
                      openChat()
                      setComposing(true)
                    }}
                    aria-label="Ask me about my work"
                    aria-haspopup="dialog"
                    className="bg-foreground/8 hover:bg-foreground/12 text-foreground relative flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-2 text-[0.8125rem] font-medium transition-colors after:absolute after:-inset-1 sm:pr-3.5"
                  >
                    <AskOrb className="size-5" />
                    <span className="hidden sm:inline">Ask me</span>
                  </button>
                  <span
                    className="bg-glass-border mx-0.5 h-5 w-px sm:mx-1"
                    aria-hidden
                  />
                  {LINKS.map((link) => (
                    <DockLink key={link.label} link={link} />
                  ))}
                  <AnimatePresence initial={false}>
                    {showTop && (
                      <motion.div
                        key="top"
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        className="flex items-center overflow-x-clip"
                      >
                        <span
                          className="bg-glass-border mx-1 h-5 w-px"
                          aria-hidden
                        />
                        <button
                          type="button"
                          onClick={() =>
                            window.scrollTo({
                              top: 0,
                              behavior: reduceMotion ? "auto" : "smooth",
                            })
                          }
                          aria-label="Back to top"
                          className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 relative flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[0.8125rem] transition-colors after:absolute after:-inset-y-1 after:inset-x-0 sm:px-3"
                        >
                          <ArrowUpIcon className="size-3.5" aria-hidden />
                          <span className="hidden sm:inline">Top</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.form
                  key="compose"
                  layout
                  onSubmit={handleFormSubmit}
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(4px)" }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className="flex w-full items-end gap-2"
                >
                  <button
                    type="button"
                    onClick={backToLinks}
                    aria-label="Show links"
                    className="hover:bg-foreground/8 grid size-10 shrink-0 place-items-center rounded-full transition-colors"
                  >
                    <AskOrb className="size-5" />
                  </button>
                  {isMessageLimitReached ? (
                    <p className="text-muted-foreground flex-1 py-2.5 text-sm">
                      That&apos;s the limit for this chat. Email me instead.
                    </p>
                  ) : (
                    <DraftInput
                      draft={draft}
                      inputRef={inputRef}
                      readOnly={isLoading || isCancelling}
                      describedBy={isOpen ? "chat-notice-panel" : "chat-notice"}
                    />
                  )}
                  <DraftCounter draft={draft} />
                  {!isOpen && hasConversation && (
                    <button
                      type="button"
                      onClick={openChat}
                      aria-label="Show the conversation"
                      className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 grid size-10 shrink-0 place-items-center rounded-full transition-colors"
                    >
                      <MessagesSquareIcon className="size-4" />
                    </button>
                  )}
                  <Button
                    type="submit"
                    size="icon"
                    aria-label={
                      queued ? "Sending" : isLoading ? "Stop" : "Submit"
                    }
                    aria-disabled={
                      isMessageLimitReached ||
                      isCancelling ||
                      queued ||
                      (!isLoading && !hasText)
                    }
                    className="size-10 shrink-0 rounded-full shadow-none aria-disabled:pointer-events-none aria-disabled:opacity-50"
                  >
                    {queued ? (
                      <Spinner />
                    ) : isLoading ? (
                      <SquareIcon className="size-4" />
                    ) : (
                      <CornerDownLeftIcon className="size-4" />
                    )}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          {mode === "compose" && (
            <ChatNotice
              id="chat-notice"
              className="glass pointer-events-auto mt-1.5 max-w-[640px] rounded-2xl px-3 py-1.5"
            />
          )}
        </div>
      </aside>
    </>
  )
}

function ChatNotice({ id, className }: { id: string; className: string }) {
  return (
    <p
      id={id}
      className={cn(
        "text-faint-foreground text-center text-[0.6875rem]",
        className
      )}
    >
      Chats are kept 90 days so I can improve answers. Don&apos;t share private
      details. To delete yours, email{" "}
      <a
        href={`mailto:${siteConfig.author.email}`}
        className="hover:text-foreground underline underline-offset-2"
      >
        {siteConfig.author.email}
      </a>
      .
    </p>
  )
}
