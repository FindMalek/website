// Who is probably on the other side, guessed from what they type. Only the
// label leaves the browser, never the text. The strongest signal so far
// wins for the rest of the session.

export type Persona = "recruiter" | "client" | "engineer" | "visitor"

const RANK: Record<Persona, number> = {
  visitor: 0,
  engineer: 1,
  client: 2,
  recruiter: 3,
}

const RULES: [Persona, RegExp][] = [
  [
    "recruiter",
    /\b(hir(e|ing)|recruit\w*|role|position|opening|vacanc\w*|candidate|interview|salary|compensation|notice period|full[- ]?time|relocat\w*|open to (work|new)|job|resume|cv|team lead|head of|cto role|poste|recrut\w*|entretien|salaire|embauche|وظيف\w*|توظيف)\b/i,
  ],
  [
    "client",
    /\b(quote|pricing|price|cost|budget|estimate|freelanc\w*|contract work|build (me|us|a|an)|mvp|my (startup|business|company|shop|store)|website for|app for|agency|devis|tarif|prix|projet)\b/i,
  ],
  [
    "engineer",
    /\b(stack|typescript|next\.?js|react|postgres\w*|drizzle|prisma|architecture|evals?|braintrust|rag|embedding|tracing|open ?source|repo|homelab|dokploy|navidrome|how (did|do) you (build|make|ship))\b/i,
  ],
]

export function classify(text: string): Persona {
  for (const [persona, pattern] of RULES) {
    if (pattern.test(text)) return persona
  }
  return "visitor"
}

const KEY = "persona"

export function currentPersona(): Persona {
  try {
    return (sessionStorage.getItem(KEY) as Persona | null) ?? "visitor"
  } catch {
    return "visitor"
  }
}

// Returns the persona after merging, and whether it changed.
export function mergePersona(next: Persona) {
  const current = currentPersona()
  if (RANK[next] <= RANK[current]) return { persona: current, changed: false }
  try {
    sessionStorage.setItem(KEY, next)
  } catch {}
  return { persona: next, changed: true }
}
