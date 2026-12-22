import type { HelperName as Name } from '../content/helpers.ts'
import {
  address,
  destinations,
  orders,
  solution,
  type Stage,
} from '../content/quest.ts'
import { draw, type Invitations } from './invitations.ts'
import type {
  Outcome,
  QuestAction,
  QuestPhase,
  Scope,
} from '../../shared/quest.ts'

import { stops, type Card } from '../content/challenges.ts'
import { introduce, type Challenge } from './challenges.ts'

export interface Quest extends Scope {
  pack?: import('../content/adventure.ts').Pack
  cards: Card[]
  game?: Challenge
  ribbon?: string
  previewed?: boolean
  phase: QuestPhase
  results: Partial<Record<Stage['id'], Outcome>>
  history: Invitations
  roles: Name[]
  pool: Name[]
  checks: Partial<Record<Name, string>>
  votes: Partial<Record<Name, string>>
  crossed: string[]
  feedback: string
  total: string
  assisted: boolean
  stamped?: boolean
  lit: boolean
}

export function depart(run: number, cards: Card[] = []): Quest {
  return {
    cards,
    run,
    turn: 1,
    phase: 'departure',
    results: {},
    history: { counts: {}, lastPair: [] },
    roles: [],
    pool: [],
    checks: {},
    votes: {},
    crossed: [],
    feedback: '',
    total: '',
    assisted: false,
    lit: false,
  }
}

function step(
  q: Quest,
  phase: QuestPhase,
  changes: Partial<Quest> = {},
): Quest {
  return {
    ...q,
    phase,
    turn: q.turn + 1,
    roles: [],
    pool: [],
    feedback: '',
    ...changes,
  }
}

export function closeBuild(q: Quest, built: number, skipped = false): Quest {
  if (q.phase !== 'building' && !(q.phase === 'intro' && skipped)) return q
  return step(q, 'rescue', {
    results: {
      ...q.results,
      square: skipped ? 'skipped' : built ? 'success' : 'assisted',
    },
  })
}

export function settleRescue(
  q: Quest,
  outcome: Outcome,
  delivered: number,
  target: number,
): Quest {
  if (q.phase !== 'rescue') return q
  if (q.results.snowfield)
    return step(q, 'cookieResult', {
      results: { ...q.results, cookies: outcome },
      total: delivered + ' of ' + target + ' cookies',
    })
  return step(q, 'result', {
    results: { ...q.results, sleigh: outcome },
    total: delivered + ' of ' + target + ' gifts',
  })
}

function assign(
  q: Quest,
  phase: 'reader' | 'pair',
  awake: Name[],
  roll: number,
) {
  const { drawn, history } = draw(
    q.history,
    awake,
    phase === 'reader' ? 1 : 2,
    roll,
  )
  return step(q, phase, {
    roles: drawn,
    history,
    pool: awake.filter((n) => !drawn.includes(n)),
  })
}

function openVote(q: Quest, matched: boolean) {
  const crossed: string[] = []
  if (q.results.square === 'success') crossed.push('c')
  if (q.results.sleigh === 'success') crossed.push('d')
  return step(q, 'vote', {
    assisted: q.assisted || !matched,
    crossed,
    feedback: matched ? 'Star Lane confirmed!' : 'Holly matched the star.',
  })
}

function checked(q: Quest) {
  return q.roles.every((n) => q.checks[n])
    ? openVote(
        q,
        q.roles.length > 0 && q.roles.every((n) => q.checks[n] === address),
      )
    : q
}

// An invitation is spent even on a pass. Only the original, uninvited pool can replace it.
function replace(q: Quest, name: Name, awake: Name[], roll: number): Quest {
  const remaining = q.roles.filter((n) => n !== name)
  const { drawn, history } = draw(
    q.history,
    q.pool.filter((n) => awake.includes(n)),
    1,
    roll,
    remaining[0],
  )
  const next = {
    ...q,
    history,
    turn: q.turn + 1,
    roles: [...remaining, ...drawn],
    pool: q.pool.filter((n) => !drawn.includes(n)),
  }
  if (q.phase === 'reader' && !next.roles.length)
    return step(next, 'reader', {
      lit: true,
      assisted: true,
      feedback: 'Holly held the lantern up to the page.',
    })
  return q.phase === 'pair' ? checked(next) : next
}

export function reconcile(q: Quest, awake: Name[], roll: number): Quest {
  if (q.phase !== 'reader' && q.phase !== 'pair') return q
  if (!awake.length) return q
  let next = q
  for (const n of q.roles)
    if (!awake.includes(n) && !q.checks[n]) next = replace(next, n, awake, roll)
  return next
}

// Reclaiming a released badge cannot cast or confirm the previous player's vote.
export function retire(q: Quest, name: Name): Quest {
  const votes = { ...q.votes }
  delete votes[name]
  const counts = { ...q.history.counts }
  delete counts[name]
  return {
    ...q,
    votes,
    history: { ...q.history, counts },
    pool: q.pool.filter((n) => n !== name),
  }
}

function celebrate(q: Quest, guided: boolean) {
  const outcome = guided || q.assisted ? 'assisted' : 'success'
  return step(q, 'complete', { results: { ...q.results, office: outcome } })
}

export function playOffice(
  q: Quest,
  actor: Name,
  captain: boolean,
  intent: QuestAction,
  awake: Name[],
  roll: number,
): Quest {
  if (!awake.includes(actor)) return q
  if (intent.action === 'advance' && captain) {
    switch (q.phase) {
      case 'departure':
        return step(q, 'intro', { results: { home: 'success' } })
      case 'intro':
        return step(q, 'building')
      case 'result':
        return q.cards.length ? introduce(q, stops[0]) : step(q, 'office')
      case 'cookieIntro':
        return step(q, 'rescue')
      case 'cookieResult':
        return step(q, 'office')
      case 'office':
        return assign(q, 'reader', awake, roll)
      case 'reader':
        return q.lit ? assign(q, 'pair', awake, roll) : q
      default:
        return q
    }
  }
  if (q.phase === 'reader' && !q.lit) {
    if (captain && intent.action === 'skip')
      return step(q, 'reader', {
        lit: true,
        assisted: true,
        feedback: 'Holly borrowed a match.',
      })
    if (!q.roles.includes(actor)) return q
    if (
      q.cards.length &&
      !q.stamped &&
      intent.action === 'shape' &&
      ['a', 'b', 'c'].includes(intent.choice)
    ) {
      const hit = intent.choice === q.cards[0].answer
      return step(q, 'reader', {
        roles: q.roles,
        pool: q.pool,
        stamped: true,
        assisted: q.assisted || !hit,
        feedback: hit ? 'Seal matched!' : 'Holly found the matching stamp.',
      })
    }
    if (intent.action === 'light' && (!q.cards.length || q.stamped))
      return step(q, 'reader', {
        lit: true,
        feedback:
          (q.feedback ? q.feedback + ' ' : '') + actor + ' lit the lantern.',
      })
    if (intent.action === 'pass') return replace(q, actor, awake, roll)
  }
  if (q.phase === 'pair') {
    if (captain && intent.action === 'skip') return openVote(q, false)
    if (!q.roles.includes(actor) || q.checks[actor]) return q
    if (intent.action === 'pass') return replace(q, actor, awake, roll)
    if (
      intent.action === 'check' &&
      destinations.some((d) => d.id === intent.choice)
    )
      return checked({ ...q, checks: { ...q.checks, [actor]: intent.choice } })
  }
  if (q.phase === 'vote') {
    if (
      captain &&
      intent.action === 'preview' &&
      (q.results.snowfield === 'success' || q.results.cookies === 'success') &&
      !q.previewed
    ) {
      const choice = orders.find((o) => o.id === q.votes[actor])
      if (!choice) return q
      return step(q, 'vote', {
        previewed: true,
        feedback:
          'Preview ' +
          choice.id.toUpperCase() +
          ' • ' +
          ((choice.id === 'a' ? q.pack?.lines.miss : undefined) ||
            choice.miss ||
            'Two different parcels for door 8!'),
      })
    }
    if (captain && intent.action === 'guide') return celebrate(q, true)
    if (intent.action !== 'vote' && intent.action !== 'send') return q
    const order = orders.find((o) => o.id === intent.choice)
    if (!order || q.crossed.includes(order.id)) return q
    if (intent.action === 'vote')
      return { ...q, votes: { ...q.votes, [actor]: order.id } }
    if (!captain || q.votes[actor] !== order.id) return q
    if (order.id === solution) return celebrate(q, false)
    return step(q, 'vote', {
      assisted: true,
      votes: {},
      crossed: [...q.crossed, order.id],
      feedback:
        (order.id === 'a' ? (q.pack?.lines.miss ?? order.miss) : order.miss) +
        ' Try again.',
    })
  }
  return q
}
