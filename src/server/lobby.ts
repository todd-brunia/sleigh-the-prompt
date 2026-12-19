import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import { helpers, type HelperName } from '../game/content/helpers.ts'
import type { ClientEvents, ServerEvents } from '../shared/lobby.ts'

export function attachLobby(server: HttpServer, controllerUrl: string) {
  const io = new Server<ClientEvents, ServerEvents>(server, {
    serveClient: false,
    maxHttpBufferSize: 4096,
  })
  const players = new Map<string, HelperName>()
  const snapshot = () => ({ controllerUrl, players: [...players.values()] })

  io.on('connection', (socket) => {
    socket.emit('lobby', snapshot())
    socket.on('join', (name) => {
      const current = players.get(socket.id)
      if (current) return socket.emit('joined', current)
      if (!helpers.some((helper) => helper.name === name))
        return socket.emit('rejected', 'invalid')
      if (players.size >= helpers.length) return socket.emit('rejected', 'full')
      if (snapshot().players.includes(name))
        return socket.emit('rejected', 'taken')

      players.set(socket.id, name)
      socket.emit('joined', name)
      io.emit('lobby', snapshot())
    })

    function release() {
      if (players.delete(socket.id)) io.emit('lobby', snapshot())
    }
    socket.on('leave', release)
    socket.on('disconnect', release)
  })
  return io
}
