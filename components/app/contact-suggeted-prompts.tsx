import { CHAT_SUGGESTIONS } from "@/config/consts"

interface SuggestedPromptsProps {
  onSuggestionClick: (suggestion: string) => void
}

export function ContactSuggestedPrompts({
  onSuggestionClick,
}: SuggestedPromptsProps) {
  return (
    <ul aria-label="Suggested questions" className="flex flex-wrap gap-2">
      {CHAT_SUGGESTIONS.map((suggestion) => (
        <li key={suggestion}>
          <button
            type="button"
            onClick={() => onSuggestionClick(suggestion)}
            data-umami-event="chat-suggestion"
            data-umami-event-text={suggestion}
            className="border-glass-border text-muted-foreground hover:text-foreground hover:bg-foreground/8 rounded-full border px-3 py-1.5 text-left text-[0.8125rem] transition-colors"
          >
            {suggestion}
          </button>
        </li>
      ))}
    </ul>
  )
}
