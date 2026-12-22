import type { QuestView, QuestIntent, Scope } from './quest.ts'
import type { Scenario } from '../game/content/schema.ts'
import type { Placement, Structure } from '../game/content/building.ts'
import type { HelperName } from '../game/content/helpers.ts'
import type { Point } from '../game/mechanics/movement.ts'

export interface BuildView {
  id: number
  seconds: number
  placed: Placement[]
  previews: Placement[]
}

export interface BuildIntent {
  id: number
  site: number
  kind: Structure
  action: 'preview' | 'place'
}

export interface HelperStatus {
  carrying: boolean
  slowed: boolean
  delivered: boolean
  cooldownSeconds: number
}

export interface Mission {
  placed: Placement[]
  target: number
  delivered: number
  seconds: number
  loose: number
  frozen: number
  stunned: number
  wave: number
  result?: 'won' | 'lost'
  helpers: Partial<Record<HelperName, HelperStatus>>
}

export interface RescueScene {
  carriers: Partial<Record<HelperName, Point>>
  gifts: (Point & { frozen?: boolean })[]
  enemies: (Point & { stunned: boolean })[]
  bursts: (Point & { progress: number })[]
}

export type CaptainCommand =
  | 'briefing'
  | 'next'
  | 'back'
  | 'cancel'
  | 'start'
  | 'finish'
  | 'practice'
  | 'lobby'
  | 'restart'
  | 'invite'

export interface Lobby {
  legacy?: boolean
  customQuest?: boolean
  quest?: QuestView
  departureId?: number
  scenarioId: string
  controllerUrl: string
  players: HelperName[]
  exploring: boolean
  sleeping: HelperName[]
  online: HelperName[]
  captain?: HelperName
  briefingPage?: number
  invite: boolean
  build?: BuildView
  mission?: Mission
}

export type Positions = Partial<Record<HelperName, Point>>

export type ScenarioChoice = Pick<Scenario, 'id' | 'title'>

export interface ServerEvents {
  scenario: (selected: Scenario, choices: ScenarioChoice[]) => void
  lobby: (state: Lobby) => void
  positions: (players: Positions, scene?: RescueScene) => void
  joined: (name: HelperName, token?: string) => void
  sessionEnded: () => void
  rejected: (reason: 'taken' | 'full' | 'invalid') => void
}

export interface ClientEvents {
  resetGame: () => void
  quest: (intent: QuestIntent) => void
  selectScenario: (id: string) => void
  build: (intent: BuildIntent) => void
  join: (name: HelperName) => void
  leave: () => void
  presence: (visible: boolean) => void
  captain: (command: CaptainCommand) => void
  explore: (active: boolean) => void
  startRescue: () => void
  help: (open: boolean, scope?: Scope) => void
  burst: (scope?: Scope) => void
  steer: (direction: Point, scope?: Scope) => void
}
