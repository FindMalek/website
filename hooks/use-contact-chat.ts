"use client"

import { useEffect, useRef, useState } from "react"
import type { ChatEngineValue } from "@/providers/chat-engine"
import { useChatDock } from "@/providers/chat-provider"

import { MAX_MESSAGE_LENGTH, MAX_MESSAGES_ALLOWED } from "@/config/consts"
import { emitChatActivity } from "@/lib/chat-activity"
import { chatErrorKind, chatErrorMessage } from "@/lib/chat-error"

const NO_MESSAGES: ChatEngineValue["messages"] = []

/**
 * Reads the single shared chat from ChatProvider instead of calling
 * useChatWithTools() itself. A second useChat instance here would hold
 * messages nobody else (dock-open logic, the tool-result hooks reading
 * getGlobalChatContext()) ever looks at.
 */
export function useContactChat() {
  const { chat, engine, dockState, input, setInput, send, queued } =
    useChatDock()
  const messages = chat?.messages ?? NO_MESSAGES
  const isLoading = queued || (chat?.isLoading ?? false)

  const [isCancelling, setIsCancelling] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const isMessageLimitReached = messages.length >= MAX_MESSAGES_ALLOWED

  const isOpen = dockState === "docked"

  // Only while open: focusing an idle chat on load steals the page's keyboard focus.
  useEffect(() => {
    if (!isOpen) return

    const focusTimer = setTimeout(() => {
      if (inputRef.current && !isMessageLimitReached) {
        inputRef.current.focus()
      }
    }, 100)

    return () => clearTimeout(focusTimer)
  }, [isOpen, messages, isLoading, isCancelling, isMessageLimitReached])

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (isMessageLimitReached) return
    if (isCancelling || queued) return

    // If we're loading (streaming a response) and user sends a message,
    // interrupt the current stream and cancel any pending tool calls
    if (chat?.isLoading) {
      setIsCancelling(true)
      chat.stop()
      chat.cancelToolCall()

      setTimeout(() => {
        setIsCancelling(false)
        inputRef.current?.focus()
      }, 500)

      return
    }

    if (input.trim()) {
      emitChatActivity({ type: "submit" })
      send(input)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value.length !== input.length) {
      emitChatActivity({ type: "keystroke" })
    }
    setInput(e.target.value)
  }

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion)
    inputRef.current?.focus()
  }

  return {
    chat,
    engine,
    messages,
    hasError: !!chat?.error,
    errorMessage: chatErrorMessage(chat?.error),
    errorKind: chatErrorKind(chat?.error),
    startOver: () => {
      if (chat) setInput(chat.startOver().slice(0, MAX_MESSAGE_LENGTH))
    },
    isLoading,
    isCancelling,
    handleSuggestionClick,
    input,
    handleInputChange,
    inputRef,
    handleFormSubmit,
    isMessageLimitReached,
  }
}
