import { AlertCircleIcon, RotateCwIcon } from "lucide-react"

const EMAIL = /([\w.+-]+@[\w-]+\.[\w.-]*\w)/

interface ErrorMessageProps {
  message: string
  /** No action when there's nothing to do but wait or email. */
  action?: { label: string; onClick: () => void }
}

export function ContactChatBotErrorMessage({
  message,
  action,
}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="glass flex w-full max-w-[640px] items-start gap-2.5 rounded-2xl py-2 pl-3.5 pr-2 text-[0.8125rem]"
    >
      <AlertCircleIcon
        className="text-destructive mt-0.5 size-4 shrink-0"
        aria-hidden
      />
      <p className="min-w-0 flex-1 py-px">
        {message.split(EMAIL).map((part, index) =>
          index % 2 === 1 ? (
            <a
              key={index}
              href={`mailto:${part}`}
              className="decoration-foreground/30 hover:decoration-foreground underline underline-offset-4"
              data-umami-event="contact-click"
              data-umami-event-target="Email"
              data-umami-event-from="chat-error"
            >
              {part}
            </a>
          ) : (
            part
          )
        )}
      </p>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="text-muted-foreground hover:text-foreground hover:bg-foreground/8 -my-1 flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 font-medium transition-colors"
        >
          <RotateCwIcon className="size-3.5" aria-hidden />
          {action.label}
        </button>
      )}
    </div>
  )
}
