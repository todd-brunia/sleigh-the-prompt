import type { HelperName as Name } from '../content/helpers.ts'
import {
  lanes,
  letters,
  ribbons,
  stops,
  type Card,
  type Stop,
} from '../content/challenges.ts'
import type { QuestAction } from '../../shared/quest.ts'
import type { Quest } from './quest.ts'
import { draw } from './invitations.ts'

export interface Challenge {
  stop: Stop
  state: 'intro' | 'play' | 'reveal'
  round: number
  wins: number
  hint: boolean
  assisted: boolean
  target: string[]
  entered: string[]
  deadline?: number
  swingAt?: number
}

export function shuffled(cards: Card[], random: () => number) {
  const order = [...cards]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

export function introduce(q: Quest, stop: Stop): Quest {
  return {
    ...q,
    turn: q.turn + 1,
    phase: 'challenge',
    roles: [],
    pool: [],
    feedback: '',
    game: {
      stop,
      state: 'intro',
      round: 0,
      wins: 0,
      hint: false,
      assisted: false,
      target: [],
      entered: [],
    },
  }
}

export function triviaSeconds(q: Quest) {
  return q.pack?.cards.length ? 20 : stops[0].durationMs / 1000
}

export function roundCount(q: Quest, stop: Stop) {
  if (stop.kind !== 'trivia') return stop.rounds
  return q.pack?.cards.length
    ? q.cards.length
    : Math.min(stop.rounds, q.cards.length)
}

export function cardFor(q: Quest, round: number) {
  return q.cards[round % q.cards.length]
}
export function answerFor(card: Card) {
  return card.choices[letters.indexOf(card.answer)]
}
export const seal = (pattern: string[]) =>
  pattern.map((item) => item[0]).join(' ')
const pick = (items: string[], random: () => number) =>
  items[Math.floor(random() * items.length)]

// Round zero is a practice pitch for the first batting pair.
export function swapsOn(stop: Stop, round: number) {
  return stop.kind === 'pattern'
    ? round % 2 === 1
    : stop.kind === 'batting' && round > 0 && (round === 1 || round % 2 === 0)
}

function startTurn(
  q: Quest,
  g: Challenge,
  awake: Name[],
  now: number,
  random: () => number,
): Quest {
  const { stop, round } = g
  // The first batting pair also gets the practice pitch. A swap is part of
  // the same invitation. Preserve their replacement pool and pass history.
  const swap = q.roles.length > 0 && swapsOn(stop, round)
  const { drawn, history } = swap
    ? { drawn: [...q.roles].reverse(), history: q.history }
    : draw(q.history, awake, stop.audience === 'single' ? 1 : 2, random())
  if (!swap && drawn.length === 2 && random() < 0.5) drawn.reverse()
  const target: string[] = []
  switch (stop.kind) {
    case 'trivia':
      break
    case 'pattern': {
      const length = 3 + Math.floor(round / 2)
      while (target.length < length) {
        const options = ribbons.filter(
          (item) =>
            item !== target.at(-1) &&
            (target.length !== length - 1 || item !== target[0]),
        )
        target.push(pick(options, random))
      }
      break
    }
    case 'batting':
      target.push(pick(lanes, random))
      break
  }
  const next: Quest = {
    ...q,
    turn: q.turn + 1,
    feedback: '',
    roles: drawn,
    history,
    pool: swap ? q.pool : awake.filter((n) => !drawn.includes(n)),
    game: {
      stop,
      state: 'play',
      round,
      wins: g.wins,
      hint: false,
      assisted: false,
      target,
      entered: [],
      deadline:
        stop.kind === 'batting'
          ? undefined
          : now +
            (stop.kind === 'trivia'
              ? triviaSeconds(q) * 1000
              : stop.durationMs),
    },
  }
  return reconcileChallenge(next, awake, random)
}

function reveal(
  q: Quest,
  g: Challenge,
  hit: boolean,
  message: string,
  reason?: 'timeout' | 'skipped',
): Quest {
  const { stop, round } = g
  const practice = stop.kind === 'batting' && round === 0
  const wins = g.wins + Number(hit && !practice)
  const done = reason === 'skipped' || round + 1 >= roundCount(q, stop)
  let detail = ''
  if (stop.kind === 'trivia') {
    const card = cardFor(q, round)
    detail = answerFor(card) + '. ' + card.explanation
  } else if (stop.kind === 'pattern') {
    detail = 'Ribbon ' + seal(g.target.length ? g.target : ribbons)
  } else if (g.target.length) detail = 'Pitch • ' + g.target[0]
  return {
    ...q,
    turn: q.turn + 1,
    feedback: message + ' ' + detail,
    results: done
      ? {
          ...q.results,
          [stop.id]:
            reason === 'skipped'
              ? 'skipped'
              : wins
                ? 'success'
                : (reason ?? 'assisted'),
        }
      : q.results,
    ribbon:
      stop.kind === 'pattern'
        ? seal(g.target.length ? g.target : ribbons)
        : q.ribbon,
    roles: done ? [] : q.roles,
    pool: done ? [] : q.pool,
    game: {
      ...g,
      state: 'reveal',
      wins,
      deadline: undefined,
      swingAt: undefined,
    },
  }
}

export function expireChallenge(q: Quest, now: number) {
  const g = q.game
  if (!g || g.state !== 'play' || g.deadline === undefined || now < g.deadline)
    return q
  return reveal(
    q,
    g,
    false,
    g.swingAt
      ? 'The snowball landed in Ditto’s hat!'
      : 'Time! Holly lends a hand.',
    'timeout',
  )
}

function replace(
  q: Quest,
  g: Challenge,
  name: Name,
  awake: Name[],
  roll: number,
): Quest {
  const other = q.roles.find((n) => n !== name)
  const { drawn, history } = draw(
    q.history,
    q.pool.filter((n) => awake.includes(n)),
    1,
    roll,
    other,
  )
  const roles = q.roles.flatMap((n) => (n === name ? drawn : [n]))
  const next = {
    ...q,
    history,
    roles,
    pool: q.pool.filter((n) => !drawn.includes(n)),
  }
  if (!roles.length) return reveal(next, g, false, 'Holly takes this one.')
  return { ...next, turn: q.turn + 1 }
}

export function reconcileChallenge(
  q: Quest,
  awake: Name[],
  random: () => number,
) {
  if (!awake.length || q.game?.state !== 'play') return q
  let next = q
  for (const n of q.roles)
    if (!awake.includes(n)) next = replace(next, next.game!, n, awake, random())
  return next
}

export function playChallenge(
  q: Quest,
  actor: Name,
  captain: boolean,
  intent: QuestAction,
  awake: Name[],
  now: number,
  random: () => number,
): Quest {
  const g = q.game
  if (!g || !awake.includes(actor)) return q
  const expired = expireChallenge(q, now)
  if (expired !== q) return expired
  const { stop, state, round } = g
  const settled = !!q.results[stop.id]
  if (captain && intent.action === 'advance' && state !== 'play') {
    if (settled) {
      const next = stops[stops.indexOf(stop) + 1]
      return next
        ? introduce(q, next)
        : {
            ...q,
            turn: q.turn + 1,
            phase: 'cookieIntro',
            game: undefined,
            feedback: '',
          }
    }
    return startTurn(
      q,
      { ...g, round: state === 'intro' ? 0 : round + 1 },
      awake,
      now,
      random,
    )
  }
  if (!settled && captain && intent.action === 'skip')
    return reveal(q, g, false, 'Holly packed the clue for us.', 'skipped')
  if (state !== 'play' || !q.roles.includes(actor)) return q
  if (intent.action === 'pass') return replace(q, g, actor, awake, random())
  const update = (patch: Partial<Challenge>) => ({
    ...q,
    turn: q.turn + 1,
    game: { ...g, ...patch },
  })
  const player = q.roles.at(-1)
  switch (stop.kind) {
    case 'trivia': {
      if (intent.action === 'hint' && !g.hint) return update({ hint: true })
      if (intent.action === 'reveal')
        return reveal(q, g, false, 'The witness explains.')
      if (intent.action !== 'answer' || !letters.includes(intent.choice))
        return q
      const hit = intent.choice === cardFor(q, round).answer
      return reveal(q, g, hit, hit ? 'Right!' : 'Good try!')
    }
    case 'pattern': {
      if (actor !== player) return q
      if (intent.action === 'hint' && !g.hint) return update({ hint: true })
      if (intent.action !== 'shape' || !ribbons.includes(intent.choice))
        return q
      const entered = [...g.entered, intent.choice]
      if (entered.length < g.target.length) return update({ entered })
      const hit = entered.every((s, i) => s === g.target[i])
      return reveal(
        q,
        { ...g, entered },
        hit,
        hit ? 'Perfect wrap!' : 'Holly straightened the bow.',
      )
    }
    case 'batting': {
      if (actor !== player) return q
      if (intent.action === 'assist' && !g.assisted)
        return update({
          assisted: true,
          deadline: undefined,
          swingAt: undefined,
        })
      if (
        intent.action === 'lane' &&
        !g.entered.length &&
        lanes.includes(intent.choice)
      ) {
        const entered = [intent.choice]
        return g.assisted
          ? update({ entered })
          : update({ entered, swingAt: now + 3000, deadline: now + 5500 })
      }
      if (intent.action !== 'swing' || !g.entered.length) return q
      if (g.swingAt !== undefined && now < g.swingAt)
        return reveal(q, g, false, 'A little early! Wait for NOW.')
      const hit = g.entered[0] === g.target[0]
      return reveal(
        q,
        g,
        hit,
        hit ? 'Home run! Snow in the gears!' : 'Whoosh! Try matching the lane.',
      )
    }
  }
}
