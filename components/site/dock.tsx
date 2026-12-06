"use client"

import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useChatDock } from "@/providers/chat-provider"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  XIcon as CloseIcon,
  FileTextIcon,
  FolderIcon,
  MailIcon,
  MessagesSquareIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { CV_URL } from "@/config/links"
import { siteConfig } from "@/config/site"
import { emitChatActivity } from "@/lib/chat-activity"
import { getChatActivityLabel } from "@/lib/chatbot-activity"
import { cn } from "@/lib/utils"
import { useContactChat } from "@/hooks/use-contact-chat"

import { AskOrb } from "@/components/site/ask-orb"
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/site/brand-icons"
import { PromptInputSubmit } from "@/components/ui/prompt-input"
import { Textarea } from "@/components/ui/textarea"

// The transcript renderer pulls in markdown, code highlighting and math, so
// it only loads once someone opens the chat.
const ContactChatMessage = dynamic(
  () =>
    import("@/components/app/contact-chat-message").then(
      (m) => m.ContactChatMessage
    ),
  { ssr: false }
)
const ContactSuggestedPrompts = dynamic(
  () =>
    import("@/components/app/contact-suggeted-prompts").then(
      (m) => m.ContactSuggestedPrompts
    ),
  { ssr: false }
)
const ChatActivityStatus = dynamic(
  () =>
    import("@/components/app/chat-activity-status").then(
      (m) => m.ChatActivityStatus
    ),
  { ssr: false }
)
const ContactChatBotErrorMessage = dynamic(
  () =>
    import("@/components/app/contact-chat-bot-error-message").then(
      (m) => m.ContactChatBotErrorMessage
    ),
  { ssr: false }
)

const AT_BOTTOM_THRESHOLD = 24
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
    "group/link text-muted-foreground hover:text-foreground hover:bg-foreground/8 relative grid size-8 place-items-center rounded-full transition-colors sm:size-9"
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

export function Dock() {
  const { dockState, closeChat, openChat } = useChatDock()
  const {
    messages,
    hasError,
    errorMessage,
    isLoading,
    isCancelling,
    showSuggestions,
    handleSuggestionClick,
    input,
    handleInputChange,
    inputRef,
    handleFormSubmit,
    isMessageLimitReached,
    chatContext,
  } = useContactChat()
  const reduceMotion = useReducedMotion()
  const showTop = useScrolledPast(700)

  const isOpen = dockState === "docked"
  const [composing, setComposing] = useState(false)
  const mode: "links" | "compose" | "open" = isOpen
    ? "open"
    : composing
      ? "compose"
      : "links"

  const containerRef = useRef<HTMLDivElement>(null)
  const askRef = useRef<HTMLButtonElement>(null)
  const previousMode = useRef(mode)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messageRefs = useRef(new Map<string, HTMLDivElement>())
  const lastScrolledMessageId = useRef<string | null>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)

  const activityLabel = getChatActivityLabel(
    messages,
    chatContext.status,
    isCancelling
  )

  const backToLinks = () => {
    closeChat()
    setComposing(false)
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
      } else if (!input.trim()) setComposing(false)
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return
      if (mode === "open") {
        closeChat()
        setComposing(true)
      } else setComposing(false)
    }

    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [mode, closeChat, input])

  // Back to the links: give focus back to "Ask me" instead of the body.
  useEffect(() => {
    if (mode === "links" && previousMode.current !== "links") {
      askRef.current?.focus({ preventScroll: true })
    }
    previousMode.current = mode
  }, [mode])

  // The open chat covers the page, so the page behind it leaves the tab order.
  useEffect(() => {
    if (!isOpen) return
    const behind = document.querySelectorAll<HTMLElement>(
      "body > header, main, footer, [data-site-nav]"
    )
    behind.forEach((el) => (el.inert = true))
    return () => behind.forEach((el) => (el.inert = false))
  }, [isOpen])

  useEffect(() => {
    if (mode === "compose") {
      const id = setTimeout(() => inputRef.current?.focus(), 60)
      return () => clearTimeout(id)
    }
  }, [mode, inputRef])

  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (!lastMessage || lastMessage.id === lastScrolledMessageId.current) {
      return
    }
    lastScrolledMessageId.current = lastMessage.id
    messageRefs.current
      .get(lastMessage.id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" })
  }, [messages])

  const checkIsAtBottom = () => {
    const el = scrollAreaRef.current
    if (!el) return
    setIsAtBottom(
      el.scrollHeight - el.scrollTop - el.clientHeight < AT_BOTTOM_THRESHOLD
    )
  }

  useEffect(() => {
    checkIsAtBottom()
  }, [messages, isLoading, isCancelling])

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

      <div
        ref={containerRef}
        className="fixed inset-x-0 bottom-0 z-50 flex flex-col items-center px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] print:hidden"
      >
        <AnimatePresence>
          {isOpen && (
            <motion.section
              key="dock-transcript"
              role="dialog"
              aria-modal="true"
              aria-label="Ask about my work"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={transition}
              className="glass relative mb-2 flex max-h-[min(62vh,640px)] w-full max-w-[640px] flex-col overflow-hidden rounded-3xl shadow-2xl"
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
                  onClick={() => {
                    closeChat()
                    setComposing(true)
                  }}
                  aria-label="Close chat"
                  className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 grid size-7 place-items-center rounded-full transition-colors"
                >
                  <CloseIcon className="size-3.5" />
                </button>
              </div>

              <div
                ref={scrollAreaRef}
                onScroll={checkIsAtBottom}
                aria-live="polite"
                aria-busy={isLoading}
                className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-4"
              >
                {messages.map((message) => (
                  <div
                    key={message.id}
                    ref={(el) => {
                      if (el) messageRefs.current.set(message.id, el)
                      else messageRefs.current.delete(message.id)
                    }}
                  >
                    <ContactChatMessage message={message} />
                  </div>
                ))}
                <ChatActivityStatus label={activityLabel} />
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

              {showSuggestions && messages.length === 1 && (
                <ContactSuggestedPrompts
                  onSuggestionClick={handleSuggestionClick}
                />
              )}

              <ChatNotice
                id="chat-notice-panel"
                className="border-glass-border border-t px-4 py-2"
              />
            </motion.section>
          )}
        </AnimatePresence>

        {hasError && mode !== "links" && (
          <div className="mb-2 flex justify-center">
            <ContactChatBotErrorMessage message={errorMessage} />
          </div>
        )}

        <motion.div
          layout
          transition={transition}
          style={{ borderRadius: 28 }}
          className={cn(
            "glass flex items-center shadow-[0_8px_32px_-12px_rgb(0_0_0/0.35)]",
            mode === "links"
              ? "gap-1 p-1.5"
              : "w-full max-w-[640px] gap-2 p-1.5"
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
                className="flex items-center gap-1"
              >
                <button
                  ref={askRef}
                  type="button"
                  onClick={() => {
                    emitChatActivity({ type: "focus" })
                    if (messages.length > 1) openChat()
                    setComposing(true)
                  }}
                  aria-label="Ask me about my work"
                  className="bg-foreground/8 hover:bg-foreground/12 text-foreground flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-2 text-[0.8125rem] font-medium transition-colors sm:pr-3.5"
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
                      className="flex items-center overflow-hidden"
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
                        className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 flex h-9 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[0.8125rem] transition-colors sm:px-3"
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
                  <Textarea
                    ref={inputRef}
                    value={input}
                    onChange={handleInputChange}
                    onFocus={() => emitChatActivity({ type: "focus" })}
                    onBlur={() => emitChatActivity({ type: "blur" })}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !e.nativeEvent.isComposing
                      ) {
                        e.preventDefault()
                        e.currentTarget.form?.requestSubmit()
                      }
                    }}
                    placeholder="Ask about my work, stack or projects"
                    aria-label="Ask a question"
                    aria-describedby={
                      isOpen ? "chat-notice-panel" : "chat-notice"
                    }
                    disabled={isLoading || isCancelling}
                    rows={1}
                    className="max-h-40 min-h-10 flex-1 resize-none border-0 bg-transparent px-1 py-2.5 text-base shadow-none focus-visible:ring-0 sm:text-[0.9375rem] dark:bg-transparent"
                  />
                )}
                {!isOpen && messages.length > 1 && (
                  <button
                    type="button"
                    onClick={openChat}
                    aria-label="Show the conversation"
                    className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 grid size-10 shrink-0 place-items-center rounded-full transition-colors"
                  >
                    <MessagesSquareIcon className="size-4" />
                  </button>
                )}
                <PromptInputSubmit
                  status={isLoading ? "streaming" : undefined}
                  disabled={
                    isMessageLimitReached ||
                    isCancelling ||
                    (!isLoading && !input.trim())
                  }
                  className="size-10 shrink-0 rounded-full"
                />
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        {mode === "compose" && (
          <ChatNotice
            id="chat-notice"
            className="glass mt-1.5 max-w-[640px] rounded-2xl px-3 py-1.5"
          />
        )}
      </div>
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
