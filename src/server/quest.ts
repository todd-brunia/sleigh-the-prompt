import { destinations, orders, route } from '../game/content/quest.ts'
import type { Quest } from '../game/mechanics/quest.ts'
import type { QuestView } from '../shared/quest.ts'

const [home, square, sleigh, office] = route.stages
const rule = 'One instruction. It never says “one gift.”'
const wishes = 'Door 8 • One wants drums, one wants skates.'

// Only project the currently visible part of the story, never the route or answer key.
export function questView(q: Quest): QuestView {
  const { phase, results, run, turn, roles, votes } = q
  const inventory: QuestView['inventory'] = [
    { id: 'order', text: phase === 'complete' ? office.clue : home.clue },
  ]
  if (results.square)
    inventory.push({
      id: 'lantern',
      text: results.square === 'success' ? square.bonus! : square.clue,
    })
  if (results.sleigh) inventory.push({ id: 'label', text: sleigh.clue })
  if (results.sleigh === 'success')
    inventory.push({ id: 'seal', text: sleigh.bonus! })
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
    stops: route.stages.map(({ id, name }) => ({ id, name })),
    checked: roles.filter((n) => q.checks[n]),
    choices: [],
  }
  switch (phase) {
    case 'departure':
      return {
        ...common,
        index: 0,
        heading: route.title,
        story: home.story,
        instruction: home.instruction,
        next: 'Visit village square',
      }
    case 'intro':
    case 'building':
      return {
        ...common,
        index: 1,
        heading: 'Build together',
        story: square.story,
        instruction: square.instruction,
        preview:
          'Then 5 min • Rescue 3 gifts per starter. Drag to gifts and back to gold. Snowburst thaws ice.',
        next: phase === 'intro' ? 'Start building' : undefined,
      }
    case 'rescue':
      return {
        ...common,
        index: 2,
        heading: sleigh.name,
        story: sleigh.story,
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
          results.sleigh === 'success'
            ? 'You saved the label and its seal! The seal can rule out a fake order.'
            : 'A sock stuck to the sleigh has a torn label inside. We can still trace it!',
        instruction:
          'Remember ★ Lane, door 8. Find the matching address at the office.',
        next: 'Visit dispatch office',
      }
    case 'office':
      return {
        ...common,
        index: 3,
        heading: office.name,
        story: office.story,
        instruction: office.instruction,
        next: 'Draw a reader',
      }
    case 'reader':
      return {
        ...common,
        index: 3,
        heading: q.lit ? 'Invisible ink revealed' : 'Read the fine print',
        story: q.lit
          ? q.feedback + ' ' + rule
          : 'Ditto left a blank order on his desk. Hold it to the light!',
        instruction: q.lit
          ? 'Remember the rule. Now match the torn label.'
          : 'Reader, light the lantern on your phone. Everyone, watch for a loophole.',
        next: q.lit ? 'Draw detectives' : undefined,
      }
    case 'pair':
      return {
        ...common,
        index: 3,
        heading: 'Trace the label',
        story: 'Two houses have a door 8. Which one sent the wishes?',
        instruction:
          (roles.length === 1
            ? 'Solo detective, pick'
            : 'Detectives, each tap') +
          ' the matching address. The room can point!',
        choices: destinations,
      }
    case 'vote':
      return {
        ...common,
        index: 3,
        heading: 'One order for everyone',
        story: q.feedback + ' ' + wishes,
        instruction:
          'Which order honors both wishes? Vote on your phone. The captain sends the team’s choice.',
        choices: orders.map(({ id, text }) => ({
          id,
          text,
          eliminated: q.crossed.includes(id),
          votes: Object.values(votes).filter((v) => v === id).length,
        })),
      }
    case 'complete':
      return {
        ...common,
        index: 3,
        heading: 'Christmas saved!',
        story:
          '“Send each person their own favorite thing.” Drums, skates and a million different parcels take flight!',
        instruction:
          'Ditto files the avalanche under “Identical Instructions.”',
      }
  }
}
