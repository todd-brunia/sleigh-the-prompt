import { expect, test } from 'vitest'
import { soundCues } from './cues'
import type { Lobby, Mission } from '../../shared/lobby'

const idle: Lobby = {
  players: ['Holly', 'Pip'],
  online: ['Holly', 'Pip'],
  sleeping: [],
  exploring: false,
  invite: false,
  controllerUrl: '',
  scenarioId: 'christmas',
}
const helper = {
  carrying: false,
  slowed: false,
  cooldownSeconds: 0,
  delivered: false,
}
const mission: Mission = {
  helpers: { Holly: helper, Pip: helper },
  placed: [],
  loose: 2,
  frozen: 0,
  stunned: 0,
  wave: 0,
  target: 6,
  delivered: 0,
  seconds: 300,
}
const play = { ...idle, mission }
test('no fanfare on attach, reconnect, timer ticks or repeated results', () => {
  const win = { ...idle, mission: { ...mission, result: 'won' as const } }
  expect(soundCues(undefined, win)).toEqual([])
  expect(
    soundCues(play, { ...idle, mission: { ...mission, seconds: 299 } }),
  ).toEqual([])
  expect(soundCues(play, win)).toEqual(['won'])
  expect(soundCues(win, win)).toEqual([])
  expect(
    soundCues(play, { ...idle, mission: { ...mission, result: 'lost' } }),
  ).toEqual(['lost'])
})
test('a draft stays quiet until confirmed, launch and wave take priority', () => {
  const tool = { owner: 'Pip', site: 6, kind: 'barrier' } as const
  const build = { id: 1, seconds: 60, previews: [], placed: [] }
  const preview = { ...idle, build: { ...build, previews: [tool] } }
  const confirmed = { ...idle, build: { ...build, placed: [tool] } }
  expect(soundCues(idle, preview)).toEqual(['build'])
  expect(soundCues({ ...idle, build }, preview)).toEqual([])
  expect(soundCues(preview, confirmed)).toEqual(['place'])
  expect(soundCues(confirmed, play)).toEqual(['launch'])
  expect(
    soundCues(play, {
      ...idle,
      mission: { ...mission, delivered: 2, wave: 1 },
    }),
  ).toEqual(['wave'])
})
test('simultaneous pickups merge and effects do not repeat on cooldown ticks', () => {
  const carrying = { ...helper, carrying: true, cooldownSeconds: 5 }
  const picked = {
    ...idle,
    mission: {
      ...mission,
      stunned: 1,
      helpers: { Holly: carrying, Pip: carrying },
    },
  }
  expect(soundCues(play, picked)).toEqual(['ice', 'burst', 'pickup'])
  expect(soundCues(picked, picked)).toEqual([])
  expect(
    soundCues(picked, {
      ...idle,
      mission: {
        ...mission,
        delivered: 1,
        helpers: { Holly: helper, Pip: { ...helper, slowed: true } },
      },
    }),
  ).toEqual(['deliver', 'bump'])
})
