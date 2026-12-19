import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import { helpers, type HelperName } from '../game/content/helpers.ts'
import {
  move,
  spawn,
  steering,
  stepMs,
  type Point,
  type Steering,
} from '../game/mechanics/movement.ts'
import type { ClientEvents, ServerEvents } from '../shared/lobby.ts'

export function attachLobby(server: HttpServer, controllerUrl: string) {
  const io = new Server<ClientEvents, ServerEvents>(server, {
    serveClient: false,
    maxHttpBufferSize: 4096,
  })
  const players = new Map<string, HelperName>()
  const positions = new Map<HelperName, Point>()
  const inputs = new Map<HelperName, Steering>()
  let exploring = false
  const snapshot = () => ({
    controllerUrl,
    players: [...players.values()],
    exploring,
  })

  const simulation = setInterval(() => {
    if (!exploring) return
    const nowMs = performance.now()
    for (const [name, position] of positions) {
      positions.set(
        name,
        move(position, inputs.get(name), nowMs, [...positions.values()]),
      )
    }
  }, stepMs)
  const broadcast = setInterval(() => {
    if (exploring)
      io.to('displays').volatile.emit(
        'positions',
        Object.fromEntries(positions),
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
      socket.emit('positions', Object.fromEntries(positions))
      socket.on('explore', (active) => {
        if (
          typeof active !== 'boolean' ||
          active === exploring ||
          (active && players.size === 0)
        )
          return
        exploring = active
        inputs.clear()
        positions.clear()
        if (active)
          for (const name of players.values())
            positions.set(name, spawn([...positions.values()]))
        io.to('displays').emit('positions', Object.fromEntries(positions))
        io.emit('lobby', snapshot())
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
      if (exploring) positions.set(name, spawn([...positions.values()]))
      socket.emit('joined', name)
      io.emit('lobby', snapshot())
    })

    socket.on('steer', (direction) => {
      const name = players.get(socket.id)
      if (!name || !exploring) return
      const input = steering(direction, performance.now())
      if (input) inputs.set(name, input)
      else inputs.delete(name)
    })

    function release() {
      const name = players.get(socket.id)
      if (!name) return
      players.delete(socket.id)
      inputs.delete(name)
      positions.delete(name)
      if (!players.size) exploring = false
      io.emit('lobby', snapshot())
    }
    socket.on('leave', release)
    socket.on('disconnect', release)
  })
  return io
}
