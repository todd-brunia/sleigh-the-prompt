import type { HelperName } from '../game/content/helpers.ts'
import type { Point } from '../game/mechanics/movement.ts'

export interface Lobby {
  controllerUrl: string
  players: HelperName[]
  exploring: boolean
}

export type Positions = Partial<Record<HelperName, Point>>

export interface ServerEvents {
  lobby: (state: Lobby) => void
  positions: (players: Positions) => void
  joined: (name: HelperName) => void
  rejected: (reason: 'taken' | 'full' | 'invalid') => void
}

export interface ClientEvents {
  join: (name: HelperName) => void
  leave: () => void
  explore: (active: boolean) => void
  steer: (direction: Point) => void
}
