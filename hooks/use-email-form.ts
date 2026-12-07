import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { emailFormSchema, type EmailFormValues } from "@/config/schemas"
import { createToolResult, type ToolCallLike } from "@/lib/tool-helpers"
import { getMessageText } from "@/lib/utils"
import { getGlobalChatContext } from "@/hooks/use-chat-with-tools"

import { sendContactEmailIntroduction } from "@/actions/resend"

interface EmailFormState {
  askingDetails: boolean
  askingConfirmation: boolean
  isSubmitting: boolean
  isSubmitted: boolean
}

export function useEmailForm(toolCall: ToolCallLike) {
  const [state, setState] = useState<EmailFormState>({
    askingDetails: true,
    askingConfirmation: false,
    isSubmitting: false,
    isSubmitted: false,
  })

  const form = useForm<EmailFormValues>({
    resolver: zodResolver(emailFormSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
      website: "",
    },
  })

  // Get the global chat context
  const { addToolResult } = getGlobalChatContext()

  // Helper function to update a single property in state
  const updateState = <K extends keyof EmailFormState>(
    key: K,
    value: EmailFormState[K]
  ) => {
    setState((prev) => ({ ...prev, [key]: value }))
  }

  // Move to confirmation step
  const moveToConfirmationStep = async () => {
    try {
      const isValid = await form.trigger(["name", "email", "message"])
      if (isValid) {
        updateState("askingDetails", false)
        updateState("askingConfirmation", true)
      }
    } catch (error) {
      console.error("Error in moveToConfirmationStep:", error)
    }
  }

  // Submit the email
  const submitEmail = async (values: EmailFormValues) => {
    updateState("isSubmitting", true)

    try {
      // Get the conversation history
      // Read at send time: this form's row stops re-rendering once its
      // message is finished, so render-time messages would be stale.
      const conversationHistory = getGlobalChatContext().messages.map(
        (msg) => ({
          role: msg.role,
          message: getMessageText(msg),
        })
      )

      const result = await sendContactEmailIntroduction({
        email: values.email,
        name: values.name,
        contactPurpose: values.message,
        conversation: conversationHistory,
        website: values.website,
      })

      updateState("isSubmitted", true)

      // Create and submit tool result
      const toolResult = createToolResult(true, {
        email: values.email,
        name: values.name,
        ownerEmailSent: result.ownerEmailSent,
        userEmailSent: result.userEmailSent,
      })

      addToolResult({
        toolCallId: toolCall.toolCallId,
        tool: "saveEmail",
        result: toolResult,
      })
    } catch (error) {
      console.error("Error sending email:", error)

      addToolResult({
        toolCallId: toolCall.toolCallId,
        tool: "saveEmail",
        result: createToolResult(false, {
          error: "Failed to send email",
        }),
      })
    } finally {
      updateState("isSubmitting", false)
    }
  }

  return {
    form,
    state,
    updateState,
    moveToConfirmationStep,
    submitEmail,
  }
}
