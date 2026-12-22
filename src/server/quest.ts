import { letters, symbols, stops } from '../game/content/challenges.ts'
import { answerFor } from '../game/mechanics/challenges.ts'
import { challengeView } from './challenges.ts'
import {
  cookies,
  finale,
  destinations,
  orders,
  route,
} from '../game/content/quest.ts'
import type { Quest } from '../game/mechanics/quest.ts'
import type { QuestView } from '../shared/quest.ts'

const [home, square, sleigh, office] = route.stages
const rule = 'One instruction. It never says “one gift.”'
const wishes = 'Door 8 • One wants drums, one wants skates.'

// Only project the currently visible part of the story, never the route or answer key.
export function questView(q: Quest, now = 0): QuestView {
  const { phase } = q
  const view = project(q, now)
  const id = view.stops[view.index].id
  const portraits = q.pack?.portraits
  if (portraits && (!q.game || q.game.state === 'intro') && phase !== 'rescue')
    view.portrait = portraits[id === 'sleigh' ? 'result' : id]
  return view
}

function project(q: Quest, now: number): QuestView {
  const { phase, results, run, turn, roles, votes } = q
  const lines = q.pack?.lines
  const inventory: QuestView['inventory'] = [
    { id: 'order', text: phase === 'complete' ? office.clue : home.clue },
  ]
  if (results.square)
    inventory.push({
      id: 'lantern',
      text:
        lines?.lamp ??
        (results.square === 'success' ? square.bonus! : square.clue),
    })
  if (results.sleigh) inventory.push({ id: 'label', text: sleigh.clue })
  if (results.sleigh === 'success')
    inventory.push({ id: 'seal', text: sleigh.bonus! })
  const full = q.cards.length > 0
  const officeIndex = full ? 7 : 3
  const [room, workshop, snowfield] = stops
  if (results.room)
    inventory.push({
      id: 'witness',
      text:
        (results.room === 'success' ? room.bonus : room.clue) +
        ' • ' +
        answerFor(q.cards[0]),
    })
  if (results.workshop)
    inventory.push({
      id: 'ribbon',
      text:
        (results.workshop === 'success' ? workshop.bonus : workshop.clue) +
        ' • ' +
        q.ribbon,
    })
  if (results.snowfield)
    inventory.push({
      id: 'snowball',
      text: q.previewed
        ? 'Frozen press • Preview used'
        : results.snowfield === 'success'
          ? snowfield.bonus
          : snowfield.clue,
    })
  if (results.cookies)
    inventory.push({
      id: 'recipe',
      text: 'One order • Each guest’s favorite cookie',
    })
  if (q.lit) inventory.push({ id: 'rule', text: rule })
  if (phase === 'vote' || phase === 'complete')
    inventory.push({ id: 'wishes', text: wishes })
  const common = {
    title: route.title,
    phase,
    run,
    turn,
    results,
    inventory,
    roles,
    votes,
    stops: (full
      ? [home, square, sleigh, ...stops, cookies, office, finale]
      : route.stages
    ).map(({ id, name }) => ({ id, name })),
    checked: roles.filter((n) => q.checks[n]),
    choices: [],
  }
  switch (phase) {
    case 'challenge':
      return challengeView(q, common, now)
    case 'departure':
      return {
        ...common,
        index: 0,
        heading: route.title,
        story: lines?.home ?? home.story,
        instruction: home.instruction,
        next: 'Visit village square',
      }
    case 'intro':
    case 'building':
      return {
        ...common,
        index: 1,
        heading: 'Build together',
        story: lines?.square ?? square.story,
        instruction: square.instruction,
        preview:
          (full ? 'Then 4' : 'Then 5') +
          ' min • Rescue 3 gifts per starter. Drag to gifts and back to gold. Snowburst thaws ice.',
        next: phase === 'intro' ? 'Start building' : undefined,
      }
    case 'cookieIntro':
    case 'cookieResult':
    case 'rescue':
      if (results.snowfield) {
        const done = phase === 'cookieResult'
        const won = results.cookies === 'success'
        return {
          ...common,
          index: 6,
          heading: done ? q.total : cookies.name,
          story: done
            ? won
              ? (lines?.recovered ??
                'Waffles found Santa’s original order! You can preview a delivery.')
              : (lines?.assisted ??
                'Crumbot sneezed out the missing order. Waffles caught it!')
            : (lines?.cookies ??
              'Ditto ordered identical snacks. Crumbot vacuumed up every cookie, then sneezed! Help Waffles rescue both batches.'),
          instruction: done
            ? '“Bring each guest their favorite cookie.” One order, different treats. Could that work for gifts?'
            : 'Holly becomes Waffles, same badge! 2½ min • Two cookies per starter. Take one at a time to gold. Flour Puff thaws the second batch.',
          next: done
            ? 'Visit dispatch office'
            : phase === 'cookieIntro'
              ? 'Start Cookie Caper'
              : undefined,
        }
      }
      return {
        ...common,
        index: 2,
        heading: sleigh.name,
        story: full ? sleigh.story.replace('five', 'four') : sleigh.story,
        instruction: sleigh.instruction,
      }
    case 'result':
      return {
        ...common,
        index: 2,
        heading:
          (results.sleigh === 'success'
            ? 'Loaded! '
            : results.sleigh === 'timeout'
              ? 'Time! '
              : 'Onward! ') + q.total,
        story:
          lines?.result ??
          (results.sleigh === 'success'
            ? 'You saved the label and its seal! The seal can rule out a fake order.'
            : 'A sock stuck to the sleigh has a torn label inside. We can still trace it!'),
        instruction:
          'Remember ★ Lane, door 8. Find the matching address at the office.',
        next: full ? 'Visit Ask the Room' : 'Visit dispatch office',
      }
    case 'office':
      return {
        ...common,
        index: officeIndex,
        heading: office.name,
        story: full
          ? 'Remember “' +
            answerFor(q.cards[0]) +
            '”? The witness hid a note under that word. Light it to read the rule.'
          : office.story,
        instruction: office.instruction,
        next: 'Draw a reader',
      }
    case 'reader':
      if (full && !q.lit && !q.stamped) {
        const card = q.cards[0]
        const offset =
          symbols.indexOf(q.ribbon![0]) - letters.indexOf(card.answer)
        return {
          ...common,
          index: 7,
          heading: 'Stamp the order',
          story:
            'Which stamp matches the first witness answer and the first shape on the Workshop ribbon?',
          instruction:
            'Ask the room. Reader, tap the matching stamp, then light the lantern.',
          choices: card.choices.map((text, i) => ({
            id: letters[i],
            text: symbols[(i + offset + 3) % 3] + ' ' + text,
          })),
        }
      }
      return {
        ...common,
        index: officeIndex,
        heading: q.lit ? 'Invisible ink revealed' : 'Read the fine print',
        story: q.lit
          ? q.feedback +
            ' ' +
            rule +
            (full ? ' The most popular toy still left someone out.' : '')
          : q.feedback +
            ' ' +
            (lines?.reader ??
              'Ditto left a blank order on his desk. Hold it to the light!'),
        instruction: q.lit
          ? 'Remember the rule. Now match the torn label.'
          : 'Reader, light the lantern on your phone. Everyone, watch for a loophole.',
        next: q.lit ? 'Draw detectives' : undefined,
      }
    case 'pair':
      return {
        ...common,
        index: officeIndex,
        heading: 'Trace the label',
        story: full
          ? 'Match the Workshop seal and the torn label. Which house is genuine?'
          : 'Two houses have a door 8. Which one sent the wishes?',
        instruction:
          (roles.length === 1
            ? 'Solo detective, pick'
            : 'Detectives, each tap') +
          ' the matching address. The room can point!',
        choices: full
          ? destinations.map((d, i) => ({
              ...d,
              text:
                d.text +
                ' • ' +
                (i ? q.ribbon!.split(' ').reverse().join(' ') : q.ribbon) +
                (i === 0 && results.workshop === 'success' ? ' ✓' : ''),
            }))
          : destinations,
      }
    case 'vote':
      return {
        ...common,
        index: officeIndex,
        heading: 'One order for everyone',
        canPreview:
          (results.snowfield === 'success' || results.cookies === 'success') &&
          !q.previewed,
        story: q.feedback + ' ' + wishes,
        instruction:
          'Which order honors both wishes? Vote on your phone. The captain sends the team’s choice.',
        choices: orders.map(({ id, text }) => ({
          id,
          text:
            (id === 'a' ? (lines?.decoy ?? text) : text) +
            (id === 'a' && results.room === 'success'
              ? ' (Witness disagrees)'
              : ''),
          eliminated: q.crossed.includes(id),
          votes: Object.values(votes).filter((v) => v === id).length,
        })),
      }
    case 'complete':
      return {
        ...common,
        index: common.stops.length - 1,
        heading: 'Christmas saved!',
        story:
          lines?.complete ??
          '“Send each person their own favorite thing.” Drums, skates and a million different parcels take flight!',
        instruction:
          lines?.ending ??
          'Ditto files the avalanche under “Identical Instructions.”',
      }
  }
}
