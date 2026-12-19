import { randomUUID } from 'node:crypto'
import type { HelperName } from '../game/content/helpers.ts'

export const presenceTimeoutMs = 3_500
export const reservationMs = 120_000

export interface Seat {
  name: HelperName
  token?: string
  socketId?: string
  active: boolean
  seenMs: number
}

export function claimSeat(
  name: HelperName,
  socketId: string,
  recover: boolean,
  active: boolean,
  now: number,
): Seat {
  return {
    name,
    socketId,
    token: recover ? randomUUID() : undefined,
    active,
    seenMs: now,
  }
}
