import { useCallback, useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type {
  ClientEvents,
  Lobby,
  Positions,
  ServerEvents,
} from '../../shared/lobby'
import type { HelperName } from '../../game/content/helpers'

export function useLobby(display = false) {
  const positions = useRef<Positions>({})
  const [socket] = useState<Socket<ServerEvents, ClientEvents>>(() =>
    io({ autoConnect: false, auth: { display } }),
  )
  const [lobby, setLobby] = useState<Lobby>()
  const [joined, setJoined] = useState<HelperName>()
  const [message, setMessage] = useState('')
  useEffect(() => {
    socket.on('lobby', (state) => {
      if (!state.exploring) positions.current = {}
      setLobby(state)
    })
    socket.on('positions', (state) => {
      positions.current = state
    })
    socket.on('joined', setJoined)
    socket.on('rejected', (reason) => {
      if (reason === 'taken')
        setMessage('That helper was just picked. Try another!')
      if (reason === 'invalid')
        setMessage('Refresh to see the current helpers.')
      // A full roster already shows the waiting screen.
    })
    socket.on('disconnect', () => {
      positions.current = {}
      setLobby(undefined)
      setJoined(undefined)
      setMessage('')
    })
    socket.connect()
    return () => {
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [socket])

  function join(name: HelperName) {
    if (socket.connected) {
      setMessage('')
      socket.emit('join', name)
    }
  }
  function leave() {
    if (socket.connected) socket.emit('leave')
    setJoined(undefined)
    setMessage('')
  }
  const steer = useCallback<ClientEvents['steer']>(
    (direction) => {
      if (!socket.connected) return
      if (direction.x === 0 && direction.z === 0)
        socket.emit('steer', direction)
      else socket.volatile.emit('steer', direction)
    },
    [socket],
  )
  function explore(active: boolean) {
    if (socket.connected) socket.emit('explore', active)
  }
  return { lobby, joined, message, join, leave, positions, steer, explore }
}
