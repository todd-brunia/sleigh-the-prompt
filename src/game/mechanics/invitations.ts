import type { HelperName as Name } from '../content/helpers.ts'

export interface Invitations {
  counts: Partial<Record<Name, number>>
  lastPair: Name[]
}

// Rank complete pairs so a random first draw never forces an avoidable repeat.
export function draw(
  history: Invitations,
  eligible: Name[],
  size: 1 | 2,
  roll: number,
  partner?: Name,
) {
  const count = (n: Name) => history.counts[n] ?? 0
  const groups =
    size === 2 && eligible.length > 1
      ? eligible.flatMap((a, i) => eligible.slice(i + 1).map((b) => [a, b]))
      : eligible.map((a) => [a])
  const score = (group: Name[]) => group.reduce((sum, n) => sum + count(n), 0)
  const min = Math.min(...groups.map(score))
  const fair = groups.filter((group) => score(group) === min)
  const fresh = fair.filter((group) =>
    [...group, ...(partner ? [partner] : [])].some(
      (n) => !history.lastPair.includes(n),
    ),
  )
  const pool = fresh.length ? fresh : fair
  const drawn = pool[Math.floor(roll * pool.length)] ?? []
  const counts = { ...history.counts }
  for (const n of drawn) counts[n] = count(n) + 1
  const pair = partner ? [partner, ...drawn] : drawn
  return {
    drawn,
    history: { counts, lastPair: pair.length === 2 ? pair : history.lastPair },
  }
}
