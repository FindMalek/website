import type { Song } from "./library"

// A small in-memory copy of lodesong's search (`apps/api/src/search-index.ts`).
// The real one is SQLite FTS5 on the server: a words table and a trigram
// table. Here both are plain inverted indexes. Same normalizing, same tiers
// (exact name, name prefix, every word as a prefix, then trigram similarity
// of at least 0.5), same play-count tiebreak. Inside a tier the real one
// orders by FTS5's bm25; this one uses shorter text first and shared trigram
// count, which is close but not the same.

export type Tier = 0 | 1 | 2 | 3

export interface Hit {
  song: Song
  tier: Tier
  score: number
}

export interface SearchIndex {
  query: (text: string) => { hits: Hit[]; matched: number }
}

const CANDIDATES = 200
const TRIGRAM_ROWS = 300
const SHOWN = 8

export function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\s*[([]?\b(?:feat|ft|featuring)\b\.?.*$/u, "")
    .replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/^the\s+/, "")
}

function trigrams(text: string): Set<string> {
  const compact = ` ${normalize(text).replace(/\s+/g, "")} `
  const grams = new Set<string>()
  for (let i = 0; i + 3 <= compact.length; i += 1)
    grams.add(compact.slice(i, i + 3))
  return grams
}

function similarity(query: string, candidate: string): number {
  const wanted = trigrams(query)
  if (!wanted.size) return 0
  const have = trigrams(candidate)
  let shared = 0
  for (const gram of wanted) if (have.has(gram)) shared += 1
  return shared / wanted.size
}

function lowerBound(sorted: string[], value: string) {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const mid = (low + high) >>> 1
    if ((sorted[mid] as string) < value) low = mid + 1
    else high = mid
  }
  return low
}

export function buildIndex(songs: Song[]): SearchIndex {
  const count = songs.length
  const names = songs.map((song) => normalize(song.title))
  const texts = songs.map((song) =>
    normalize([song.title, song.artist, song.album].join(" "))
  )
  const lengths = texts.map((text) => text.split(" ").length)

  const exact = new Map<string, number[]>()
  names.forEach((name, id) => {
    const list = exact.get(name)
    if (list) list.push(id)
    else exact.set(name, [id])
  })

  // Name prefix: a sorted list, like the (kind, norm) index `like 'x%'` uses.
  const byName = names
    .map((_, id) => id)
    .sort((a, b) => {
      const x = names[a] as string
      const y = names[b] as string
      return x < y ? -1 : x > y ? 1 : a - b
    })
  const sortedNames = byName.map((id) => names[id] as string)

  // Words: vocabulary → songs, matched as prefixes like FTS5's `"word"*`.
  const wordPostings = new Map<string, number[]>()
  texts.forEach((text, id) => {
    for (const word of new Set(text.split(" "))) {
      const list = wordPostings.get(word)
      if (list) list.push(id)
      else wordPostings.set(word, [id])
    }
  })
  const vocabulary = [...wordPostings.keys()].sort()

  // Trigrams of the text with and without spaces, so "nightglass" finds
  // "night glass", like the real fts_trigram rows.
  const gramPostings = new Map<string, number[]>()
  texts.forEach((text, id) => {
    const indexed = `${text} ${text.replace(/\s+/g, "")}`
    const seen = new Set<string>()
    for (let i = 0; i + 3 <= indexed.length; i += 1)
      seen.add(indexed.slice(i, i + 3))
    for (const gram of seen) {
      const list = gramPostings.get(gram)
      if (list) list.push(id)
      else gramPostings.set(gram, [id])
    }
  })

  const marks = new Uint8Array(count)
  const shared = new Uint16Array(count)

  const query = (text: string) => {
    const q = normalize(text)
    if (!q) return { hits: [], matched: 0 }
    const hits = new Map<number, Hit>()
    const add = (id: number, tier: Tier, score: number) => {
      if ((hits.get(id)?.tier ?? 9) <= tier) return
      const song = songs[id] as Song
      hits.set(id, {
        song,
        tier,
        score: score - Math.log1p(song.plays) * 0.1,
      })
    }

    for (const id of (exact.get(q) ?? []).slice(0, 50)) add(id, 0, 0)

    for (
      let at = lowerBound(sortedNames, q), taken = 0;
      at < sortedNames.length &&
      (sortedNames[at] as string).startsWith(q) &&
      taken < 100;
      at += 1, taken += 1
    )
      add(byName[at] as number, 1, 0)

    const words = q.split(" ").filter(Boolean)
    marks.fill(0)
    words.forEach((word, position) => {
      for (
        let at = lowerBound(vocabulary, word);
        at < vocabulary.length && (vocabulary[at] as string).startsWith(word);
        at += 1
      )
        for (const id of wordPostings.get(vocabulary[at] as string) ?? [])
          if (marks[id] === position) marks[id] = position + 1
    })
    const wordMatches: number[] = []
    for (let id = 0; id < count; id += 1)
      if (marks[id] === words.length) wordMatches.push(id)
    wordMatches
      .sort((a, b) => (lengths[a] as number) - (lengths[b] as number))
      .slice(0, CANDIDATES)
      .forEach((id) => add(id, 2, (lengths[id] as number) / 100))

    const compact = q.replace(/\s+/g, "")
    if (hits.size < CANDIDATES && compact.length >= 3) {
      const grams = new Set<string>()
      for (let i = 0; i + 3 <= compact.length; i += 1)
        grams.add(compact.slice(i, i + 3))
      const touched: number[] = []
      for (const gram of grams)
        for (const id of gramPostings.get(gram) ?? []) {
          if (shared[id] === 0) touched.push(id)
          shared[id] = (shared[id] as number) + 1
        }
      touched
        .sort((a, b) => (shared[b] as number) - (shared[a] as number))
        .slice(0, TRIGRAM_ROWS)
        .forEach((id) => {
          const score = similarity(q, texts[id] as string)
          if (score >= 0.5) add(id, 3, -score)
        })
      for (const id of touched) shared[id] = 0
    }

    const ranked = [...hits.values()]
      .sort((a, b) => a.tier - b.tier || a.score - b.score)
      .slice(0, CANDIDATES)
    return { hits: ranked.slice(0, SHOWN), matched: ranked.length }
  }

  return { query }
}
