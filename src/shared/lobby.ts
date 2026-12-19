import type { HelperName } from '../game/content/helpers.ts'
import type { Point } from '../game/mechanics/movement.ts'

export interface HelperStatus {
  carrying: boolean
  slowed: boolean
  delivered: boolean
  cooldownSeconds: number
}

export interface Mission {
  target: number
  delivered: number
  seconds: number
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
  | 'practice'
  | 'lobby'
  | 'restart'
  | 'invite'

export interface Lobby {
  controllerUrl: string
  players: HelperName[]
  exploring: boolean
  sleeping: HelperName[]
  online: HelperName[]
  captain?: HelperName
  briefingPage?: number
  invite: boolean
  mission?: Mission
}

export type Positions = Partial<Record<HelperName, Point>>

export interface ServerEvents {
  lobby: (state: Lobby) => void
  positions: (players: Positions, scene?: RescueScene) => void
  joined: (name: HelperName, token?: string) => void
  sessionEnded: () => void
  rejected: (reason: 'taken' | 'full' | 'invalid') => void
}

export interface ClientEvents {
  join: (name: HelperName) => void
  leave: () => void
  presence: (visible: boolean) => void
  captain: (command: CaptainCommand) => void
  explore: (active: boolean) => void
  startRescue: () => void
  help: (open: boolean) => void
  burst: () => void
  steer: (direction: Point) => void
}
