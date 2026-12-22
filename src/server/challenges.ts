import {
  lanes,
  letters,
  ribbons,
  stops,
  symbols,
} from '../game/content/challenges.ts'
import type { HelperName } from '../game/content/helpers.ts'
import {
  roundCount,
  triviaSeconds,
  cardFor,
  seal,
  swapsOn,
} from '../game/mechanics/challenges.ts'
import type { Quest } from '../game/mechanics/quest.ts'
import type { Lobby } from '../shared/lobby.ts'
import type { QuestView } from '../shared/quest.ts'

// The TV and other controllers never receive the reader's target.
export function privateCue(lobby: Lobby, q: Quest, reader: HelperName): Lobby {
  const g = q.game
  const view = lobby.quest
  if (
    !g ||
    !view?.game ||
    g.state !== 'play' ||
    reader !== q.roles[0] ||
    !g.target.length
  )
    return lobby
  return {
    ...lobby,
    quest: { ...view, game: { ...view.game, cue: g.target.join('  ') } },
  }
}

export function challengeView(
  q: Quest,
  common: Pick<
    QuestView,
    | 'title'
    | 'phase'
    | 'run'
    | 'turn'
    | 'results'
    | 'inventory'
    | 'roles'
    | 'votes'
    | 'stops'
    | 'checked'
    | 'choices'
  >,
  now: number,
): QuestView {
  const g = q.game!
  const { stop, state, round } = g
  const index = stops.indexOf(stop)
  const solo = q.roles.length === 1
  const progress =
    stop.kind === 'batting'
      ? round
        ? 'Pitch ' + round + ' / ' + (stop.rounds - 1)
        : 'Practice pitch'
      : (stop.kind === 'trivia' ? 'Question ' : 'Parcel ') +
        (round + 1) +
        ' / ' +
        roundCount(q, stop)
  const game: NonNullable<QuestView['game']> = {
    state,
    progress,
    jobs: [],
    seconds:
      g.deadline !== undefined && !g.swingAt
        ? Math.max(0, Math.ceil((g.deadline - now) / 1000))
        : undefined,
  }
  const view: QuestView = {
    ...common,
    game,
    index: index + 3,
    heading: stop.name,
    story: q.pack?.lines[stop.id] ?? stop.story,
    instruction: stop.instruction,
  }
  if (state === 'intro')
    return {
      ...view,
      instruction: stop.kind === 'trivia'
        ? `${roundCount(q, stop)} question${roundCount(q, stop) === 1 ? '' : 's'} · ${triviaSeconds(q)}s each. Watch for your badge. Ask a guest, tap an answer, then Lock in answer.`
        : stop.instruction,
      next:
        stop.kind === 'trivia'
          ? 'Draw a helper'
          : stop.kind === 'pattern'
            ? 'Draw wrappers'
            : 'Practice pitch',
    }
  if (state === 'reveal') {
    const done = q.results[stop.id]
    const swap = q.roles.length > 1 && swapsOn(stop, round + 1)
    const soloAgain = solo && swapsOn(stop, round + 1)
    const reward = common.inventory.at(-1)!.text
    return {
      ...view,
      roles: [],
      heading: progress,
      story: q.feedback,
      instruction: done
        ? 'In the sleigh • ' + reward
        : soloAgain
          ? 'One phone can do both jobs. Try another!'
          : swap
            ? 'Trade jobs. Coaches, help the new player!'
            : 'Time to draw again. Who can help from the couch?',
      next: done
        ? 'Visit ' + (stops[index + 1]?.name ?? 'Cookie Caper')
        : soloAgain
          ? 'Next solo turn'
          : swap
            ? 'Swap roles'
            : 'Next draw',
    }
  }
  switch (stop.kind) {
    case 'trivia': {
      const card = cardFor(q, round)
      game.jobs = ['Answer']
      if (g.hint || (game.seconds ?? 40) <= (q.pack?.cards.length ? 11 : 22))
        game.hint = card.hint
      return {
        ...view,
        heading: card.topic,
        story: card.question,
        instruction: card.consult,
        choices: card.choices.map((text, i) => ({
          id: letters[i],
          text: symbols[i] + ' ' + text,
        })),
      }
    }
    case 'pattern': {
      game.jobs = solo ? ['Read & wrap'] : ['Describe', 'Wrap']
      game.ribbon =
        seal(g.entered) +
        ' ' +
        Array(g.target.length - g.entered.length)
          .fill('＿')
          .join(' ')
      if (g.hint) game.hint = 'Next • ' + g.target[g.entered.length]
      return {
        ...view,
        story: solo
          ? 'Remember the ribbon. Hide it to wrap.'
          : 'Describe the secret ribbon from left to right.',
        instruction: 'Room, echo the shapes. Wrapper, tap them in order.',
        choices: ribbons.map((text) => ({ id: text, text })),
      }
    }
    case 'batting': {
      game.jobs = solo ? ['Call & bat'] : ['Call', 'Bat']
      game.assisted = g.assisted
      if (g.entered.length)
        game.beat =
          g.swingAt === undefined
            ? 'Swing anytime'
            : now >= g.swingAt
              ? 'NOW'
              : String(Math.ceil((g.swingAt - now) / 1000))
      return {
        ...view,
        story: game.beat
          ? 'Bat ready • ' + g.entered[0]
          : 'Caller, say the lane on your phone out loud.',
        instruction: game.beat
          ? g.assisted
            ? 'Batter, tap Swing when ready.'
            : 'Count down together. Tap Swing on NOW!'
          : 'Room, repeat the call. Batter, tap that lane.',
        choices: game.beat ? [] : lanes.map((text) => ({ id: text, text })),
      }
    }
  }
}
