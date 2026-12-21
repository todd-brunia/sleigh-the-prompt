import type { HelperName } from '../game/content/helpers.ts'
import type { Stage } from '../game/content/quest.ts'

export type QuestPhase =
  | 'departure'
  | 'intro'
  | 'building'
  | 'rescue'
  | 'result'
  | 'office'
  | 'reader'
  | 'pair'
  | 'vote'
  | 'complete'
export type Outcome = 'success' | 'assisted' | 'timeout' | 'skipped'
export type QuestAction =
  | {
      action:
        | 'start'
        | 'advance'
        | 'finish'
        | 'skip'
        | 'pass'
        | 'light'
        | 'guide'
        | 'exit'
        | 'replay'
        | 'showQR'
        | 'hideQR'
    }
  | { action: 'check' | 'vote' | 'send'; choice: string }
export interface Scope {
  run: number
  turn: number
}
export type QuestIntent = Scope & QuestAction
export interface QuestView extends Scope {
  title: string
  phase: QuestPhase
  stops: { id: Stage['id']; name: string }[]
  index: number
  heading: string
  story: string
  instruction: string
  inventory: {
    id: 'order' | 'lantern' | 'label' | 'seal' | 'rule' | 'wishes'
    text: string
  }[]
  preview?: string
  results: Partial<Record<Stage['id'], Outcome>>
  roles: HelperName[]
  checked: HelperName[]
  choices: { id: string; text: string; eliminated?: boolean; votes?: number }[]
  votes: Partial<Record<HelperName, string>>
  next?: string
}
