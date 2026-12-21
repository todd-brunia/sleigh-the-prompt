import type { Lobby } from '../../shared/lobby'

export type Cue =
  | 'join'
  | 'build'
  | 'place'
  | 'launch'
  | 'wave'
  | 'pickup'
  | 'deliver'
  | 'burst'
  | 'ice'
  | 'bump'
  | 'won'
  | 'lost'

// Compare reliable snapshots only. Attaching a display midway is silent.
export function soundCues(previous: Lobby | undefined, current: Lobby): Cue[] {
  if (!previous || previous.scenarioId !== current.scenarioId) return []
  if (current.quest && previous.quest?.phase !== current.quest.phase) {
    if (current.quest.phase === 'complete') return ['won']
    if (current.quest.phase === 'result')
      return [current.quest.results.sleigh === 'success' ? 'won' : 'deliver']
    if (!current.build && !current.mission) return ['wave']
  }
  const plan = current.build
  if (plan) {
    if (previous.build?.id !== plan.id) return ['build']
    const old = previous.build.placed
    return plan.placed.some(
      (p) =>
        !old.some(
          (q) => p.owner === q.owner && p.kind === q.kind && p.site === q.site,
        ),
    )
      ? ['place']
      : []
  }
  const next = current.mission
  if (!next)
    return current.players.length > previous.players.length ? ['join'] : []
  const before = previous.mission
  if (!before) return ['launch']
  if (next.result) return before.result ? [] : [next.result]
  if (next.wave !== before.wave) return ['wave']
  const cues = new Set<Cue>()
  if (next.delivered > before.delivered) cues.add('deliver')
  if (next.frozen < before.frozen || next.stunned > before.stunned)
    cues.add('ice')
  for (const name of current.players) {
    const a = before.helpers[name],
      b = next.helpers[name]
    if (!a || !b) continue
    if (!a.cooldownSeconds && b.cooldownSeconds) cues.add('burst')
    if (!a.slowed && b.slowed) cues.add('bump')
    if (!a.carrying && b.carrying) cues.add('pickup')
  }
  return [...cues]
}
