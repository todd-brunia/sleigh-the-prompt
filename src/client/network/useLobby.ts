import { useEffect, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type { ClientEvents, Lobby, ServerEvents } from '../../shared/lobby'
import type { HelperName } from '../../game/content/helpers'

export function useLobby() {
  const [socket] = useState<Socket<ServerEvents, ClientEvents>>(() =>
    io({ autoConnect: false }),
  )
  const [lobby, setLobby] = useState<Lobby>()
  const [joined, setJoined] = useState<HelperName>()
  const [message, setMessage] = useState('')
  useEffect(() => {
    socket.on('lobby', setLobby)
    socket.on('joined', setJoined)
    socket.on('rejected', (reason) => {
      if (reason === 'taken') setMessage('That helper was just picked. Try another!')
      if (reason === 'invalid') setMessage('Refresh to see the current helpers.')
      // A full roster already shows the waiting screen.
    })
    socket.on('disconnect', () => {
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
  return { lobby, joined, message, join, leave }
}
