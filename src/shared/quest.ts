import type { HelperName } from '../game/content/helpers.ts'
import type { Stage } from '../game/content/quest.ts'

export type QuestPhase =
  | 'departure'
  | 'intro'
  | 'building'
  | 'rescue'
  | 'cookieIntro'
  | 'cookieResult'
  | 'result'
  | 'challenge'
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
        | 'family'
        | 'hint'
        | 'reveal'
        | 'assist'
        | 'swing'
        | 'preview'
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
  | {
      action: 'answer' | 'shape' | 'lane' | 'check' | 'vote' | 'send'
      choice: string
    }
export interface Scope {
  run: number
  turn: number
}
export type QuestIntent = Scope & QuestAction
export interface QuestView extends Scope {
  portrait?: { label: string; layers: [string, string][] }
  title: string
  phase: QuestPhase
  stops: { id: Stage['id']; name: string }[]
  index: number
  heading: string
  story: string
  instruction: string
  inventory: {
    id:
      | 'recipe'
      | 'witness'
      | 'ribbon'
      | 'snowball'
      | 'order'
      | 'lantern'
      | 'label'
      | 'seal'
      | 'rule'
      | 'wishes'
    text: string
  }[]
  preview?: string
  results: Partial<Record<Stage['id'], Outcome>>
  roles: HelperName[]
  checked: HelperName[]
  choices: { id: string; text: string; eliminated?: boolean; votes?: number }[]
  votes: Partial<Record<HelperName, string>>
  next?: string
  canPreview?: boolean
  game?: {
    state: 'intro' | 'play' | 'reveal'
    progress: string
    seconds?: number
    jobs: string[]
    cue?: string
    hint?: string
    ribbon?: string
    beat?: string
    assisted?: boolean
  }
}
