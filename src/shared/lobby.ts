import type { HelperName } from '../game/content/helpers.ts'

export interface Lobby {
  controllerUrl: string
  players: HelperName[]
}

export interface ServerEvents {
  lobby: (state: Lobby) => void
  joined: (name: HelperName) => void
  rejected: (reason: 'taken' | 'full' | 'invalid') => void
}

export interface ClientEvents {
  join: (name: HelperName) => void
  leave: () => void
}
