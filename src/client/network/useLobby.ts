import type { QuestAction } from '../../shared/quest'
import { adventure } from '../adventure'
import { classic } from '../../game/content/scenario'
import { useMemo, useCallback, useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import type {
  ClientEvents,
  ScenarioChoice,
  Lobby,
  Positions,
  RescueScene,
  ServerEvents,
} from '../../shared/lobby'
import type { HelperName } from '../../game/content/helpers'

const seatKey = 'sleigh-controller-seat'

function readSeat() {
  try {
    return sessionStorage.getItem(seatKey) ?? undefined
  } catch {
    return undefined
  }
}

function saveSeat(token?: string) {
  try {
    if (token) sessionStorage.setItem(seatKey, token)
    else sessionStorage.removeItem(seatKey)
  } catch {
    /* Storage may be disabled. Recovery still works until reload. */
  }
}

export function useLobby(display = false) {
  const scene = useRef<RescueScene | undefined>(undefined)
  const positions = useRef<Positions>({})
  const token = useRef(display ? undefined : readSeat())
  const [visible, setVisible] = useState(!document.hidden)
  const [socket] = useState<Socket<ServerEvents, ClientEvents>>(() =>
    io({
      autoConnect: false,
      reconnectionDelayMax: 2_000,
      timeout: 5_000,
      auth: (accept) =>
        accept({
          display,
          recover: !display,
          token: token.current,
          visible: !document.hidden,
        }),
    }),
  )
  const [scenario, setScenario] = useState(() => adventure(classic))
  const [choices, setChoices] = useState<ScenarioChoice[]>([])
  const [lobby, setLobby] = useState<Lobby>()
  const [joined, setJoined] = useState<HelperName>()
  const [message, setMessage] = useState('')
  useEffect(() => {
    socket.on('scenario', (selected, options) => {
      setScenario(adventure(selected))
      setChoices(options)
    })
    socket.on('lobby', (state) => {
      if (!state.exploring && !state.mission) positions.current = {}
      setLobby(state)
    })
    socket.on('positions', (state, world) => {
      scene.current = world
      positions.current = state
    })
    socket.on('joined', (name, key) => {
      token.current = key
      if (!display) saveSeat(key)
      setJoined(name)
    })
    socket.on('sessionEnded', () => {
      if (token.current)
        setMessage(
          'That seat has ended or moved to another tab. Pick a free badge.',
        )
      token.current = undefined
      saveSeat()
      setJoined(undefined)
    })
    socket.on('rejected', (reason) => {
      if (reason === 'taken')
        setMessage('That helper was just picked. Try another!')
      if (reason === 'invalid')
        setMessage('Refresh to see the current helpers.')
      // A full roster already shows the waiting screen.
    })
    socket.on('disconnect', () => {
      positions.current = {}
      scene.current = undefined
      setScenario(adventure(classic))
      setChoices([])
      setLobby(undefined)
      setJoined(undefined)
      setMessage('')
    })
    const retry = () => {
      if (!socket.connected) socket.connect()
    }
    const visibility = () => {
      if (!document.hidden) retry()
      setVisible(!document.hidden)
      if (!display && socket.connected)
        socket.emit('presence', !document.hidden)
    }
    const pageHide = () => {
      if (!display && socket.connected) socket.emit('presence', false)
    }
    const pulse = display
      ? undefined
      : window.setInterval(() => {
          if (!document.hidden && socket.connected)
            socket.volatile.emit('presence', true)
        }, 1_000)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('online', retry)
    window.addEventListener('pagehide', pageHide)
    window.addEventListener('pageshow', visibility)
    socket.connect()
    return () => {
      window.clearInterval(pulse)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('online', retry)
      window.removeEventListener('pagehide', pageHide)
      window.removeEventListener('pageshow', visibility)
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [socket, display])

  function join(name: HelperName) {
    if (socket.connected) {
      setMessage('')
      socket.emit('join', name)
    }
  }
  function leave() {
    if (socket.connected) socket.emit('leave')
    token.current = undefined
    saveSeat()
    setJoined(undefined)
    setMessage('')
  }
  const run = lobby?.quest?.run
  const turn = lobby?.quest?.turn
  const scope = useMemo(
    () => (run && turn ? { run, turn } : undefined),
    [run, turn],
  )
  const steer = useCallback<ClientEvents['steer']>(
    (direction) => {
      if (!socket.connected) return
      if (direction.x === 0 && direction.z === 0)
        socket.emit('steer', direction, scope)
      else socket.volatile.emit('steer', direction, scope)
    },
    [socket, scope],
  )
  function burst() {
    if (socket.connected) socket.emit('burst', scope)
  }
  return {
    recovering: !lobby && !!token.current,
    visible,
    scenario,
    choices,
    resetGame() {
      if (display && socket.connected) socket.emit('resetGame')
    },
    questAction(action: QuestAction) {
      const stamp =
        scope ??
        (lobby?.departureId ? { run: lobby.departureId, turn: 0 } : undefined)
      if (socket.connected && stamp)
        socket.emit('quest', { ...stamp, ...action })
    },
    selectScenario(id: string) {
      if (socket.connected) socket.emit('selectScenario', id)
    },
    command(command: Parameters<ClientEvents['captain']>[0]) {
      if (socket.connected) socket.emit('captain', command)
    },
    help(open: boolean) {
      if (socket.connected) socket.emit('help', open, scope)
    },
    build(intent: Parameters<ClientEvents['build']>[0]) {
      if (socket.connected) socket.emit('build', intent)
    },
    burst,
    scene,
    lobby,
    joined,
    message,
    join,
    leave,
    positions,
    steer,
  }
}
