import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import { helpers, type HelperName } from '../game/content/helpers.ts'
import {
  helperRadius,
  move,
  spawn,
  steering,
  stepMs,
  type Point,
  type Steering,
} from '../game/mechanics/movement.ts'
import {
  rescueSteering,
  startRound,
  advanceRound,
  newcomer,
  releaseGift,
  type Round,
} from '../game/mechanics/rescue.ts'
import { mission, scene } from './mission.ts'
import type { ClientEvents, ServerEvents } from '../shared/lobby.ts'

export function attachLobby(server: HttpServer, controllerUrl: string) {
  const io = new Server<ClientEvents, ServerEvents>(server, {
    serveClient: false,
    maxHttpBufferSize: 4096,
  })
  const players = new Map<string, HelperName>()
  const positions = new Map<HelperName, Point>()
  const inputs = new Map<HelperName, Steering>()
  const bursts = new Set<HelperName>()
  const sleeping = new Set<HelperName>()
  function awakePositions() {
    if (!sleeping.size) return positions
    return new Map([...positions].filter(([name]) => !sleeping.has(name)))
  }
  let exploring = false
  let round: Round | undefined
  const snapshot = () => ({
    controllerUrl,
    players: [...players.values()],
    exploring,
    sleeping: [...sleeping],
    mission: round && mission(round, performance.now()),
  })

  // Reliable roster and HUD changes only. Frame data stays on the TV channel.
  let lastState = ''
  function publish() {
    const state = snapshot()
    const key = JSON.stringify(state)
    if (key === lastState) return
    lastState = key
    io.emit('lobby', state)
  }

  function reset(mode: 'lobby' | 'explore' | 'rescue') {
    exploring = mode === 'explore'
    round =
      mode === 'rescue'
        ? startRound([...players.values()], performance.now())
        : undefined
    sleeping.clear()
    inputs.clear()
    bursts.clear()
    positions.clear()
    if (exploring || round)
      for (const name of players.values())
        positions.set(name, spawn([...awakePositions().values()]))
    io.to('displays').emit(
      'positions',
      Object.fromEntries(positions),
      round && scene(round, performance.now()),
    )
    publish()
  }

  const simulation = setInterval(() => {
    if (!exploring && !round) return
    const nowMs = performance.now()
    if (round?.returnAt !== undefined) {
      if (nowMs >= round.returnAt) reset('lobby')
      else publish()
      return
    }
    // Sleepers stay visible in the full snapshot but never enter collisions or interactions.
    const awake = awakePositions()
    for (const [name, position] of awake) {
      let input = inputs.get(name)
      if (input && round) input = rescueSteering(round, name, input, nowMs)
      const next = move(position, input, nowMs, [...awake.values()])
      awake.set(name, next)
      positions.set(name, next)
    }
    if (round) {
      round = advanceRound(round, awake, bursts, nowMs)
      if (round.result) sleeping.clear()
      bursts.clear()
      publish()
    }
  }, stepMs)
  const broadcast = setInterval(() => {
    if (exploring || round)
      io.to('displays').volatile.emit(
        'positions',
        Object.fromEntries(positions),
        round && scene(round, performance.now()),
      )
  }, 1000 / 15)
  server.once('close', () => {
    clearInterval(simulation)
    clearInterval(broadcast)
  })

  io.on('connection', (socket) => {
    socket.emit('lobby', snapshot())
    if (socket.handshake.auth.display === true) {
      socket.join('displays')
      socket.emit(
        'positions',
        Object.fromEntries(positions),
        round && scene(round, performance.now()),
      )
      socket.on('explore', (active) => {
        if (active === false && (exploring || round)) reset('lobby')
        if (active === true && !exploring && !round) {
          if (players.size) reset('explore')
          else socket.emit('lobby', snapshot())
        }
      })
      socket.on('startRescue', () => {
        if (players.size >= 2 && !exploring && (!round || round.result))
          reset('rescue')
        else socket.emit('lobby', snapshot())
      })
      return
    }
    socket.on('join', (name) => {
      const current = players.get(socket.id)
      if (current) return socket.emit('joined', current)
      if (!helpers.some((helper) => helper.name === name))
        return socket.emit('rejected', 'invalid')
      if (players.size >= helpers.length) return socket.emit('rejected', 'full')
      if (snapshot().players.includes(name))
        return socket.emit('rejected', 'taken')

      players.set(socket.id, name)
      if (round) round.helpers[name] = newcomer(performance.now())
      if (exploring || round)
        positions.set(name, spawn([...awakePositions().values()]))
      socket.emit('joined', name)
      publish()
    })

    socket.on('help', (open) => {
      const name = players.get(socket.id)
      if (
        !name ||
        typeof open !== 'boolean' ||
        (!exploring && !round) ||
        round?.result ||
        open === sleeping.has(name)
      )
        return
      inputs.delete(name)
      bursts.delete(name)
      if (open) sleeping.add(name)
      else {
        const p = positions.get(name)!
        const others = [...awakePositions().values()]
        if (
          others.some(
            (other) =>
              Math.hypot(p.x - other.x, p.z - other.z) <
              2 * helperRadius - 1e-8,
          )
        )
          positions.set(name, spawn(others))
        sleeping.delete(name)
      }
      publish()
    })
    socket.on('burst', () => {
      const name = players.get(socket.id)
      if (name && !sleeping.has(name) && round && !round.result)
        bursts.add(name)
    })
    socket.on('steer', (direction) => {
      const name = players.get(socket.id)
      if (
        !name ||
        sleeping.has(name) ||
        (!exploring && !round) ||
        round?.result
      )
        return
      const input = steering(direction, performance.now())
      if (input) inputs.set(name, input)
      else inputs.delete(name)
    })

    function release() {
      const name = players.get(socket.id)
      if (!name) return
      players.delete(socket.id)
      sleeping.delete(name)
      inputs.delete(name)
      bursts.delete(name)
      if (round) round = releaseGift(round, name, positions.get(name)!)
      positions.delete(name)
      if (!players.size) return reset('lobby')
      publish()
    }
    socket.on('leave', release)
    socket.on('disconnect', release)
  })
  return io
}
