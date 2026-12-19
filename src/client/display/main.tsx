import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { helpers } from '../../game/content/helpers'
import { Badge } from '../Badge'
import { useLobby } from '../network/useLobby'
import { FrameStats } from '../rendering/FrameStats'
import { lineup, lobbyCamera } from '../rendering/lineup'
import { Canvas } from '@react-three/fiber'
import { Scene } from '../rendering/Scene'
import './style.css'

const showStats = new URLSearchParams(location.search).has('perf')

export function Display() {
  const { lobby } = useLobby()
  const players = (lobby?.players ?? []).map((name) =>
    helpers.find((helper) => helper.name === name)!,
  )
  const output = useRef<HTMLOutputElement>(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const update = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  return (
    <main>
      <div className="moon" />
      <Canvas
        dpr={1}
        camera={lobbyCamera}
        gl={{ antialias: true, alpha: true }}
        fallback={
          <p>Open in a WebGL 2 browser with hardware acceleration enabled.</p>
        }
      >
        <Scene players={players} />
        {showStats && <FrameStats output={output} />}
      </Canvas>
      <h1>
        <span>Operation</span>Save Christmas
      </h1>
      {showStats && <output ref={output} />}
      <aside aria-label="Join the village">
        {!lobby ? (
          'Connecting…'
        ) : !lobby.controllerUrl ? (
          'Connect the host to Wi-Fi and restart.'
        ) : (
          <>
            <strong>Scan to join</strong>
            <QRCodeSVG
              value={lobby.controllerUrl}
              title="Join with your phone"
              marginSize={4}
              level="M"
              fgColor="#081339"
            />
            <small>{lobby.controllerUrl.replace(/^https?:\/\//, '')}</small>
          </>
        )}
        {lobby && (
          <div>
            {players.length} / {helpers.length} helpers
            {players.length === helpers.length && ' · Full'}
          </div>
        )}
      </aside>
      <ul aria-label="Village helpers">
        {players.map((player, index) => {
          const { offsetVh, topVh } = lineup(players.length, index)
          return (
            <li
              key={player.name}
              style={{
                left: `calc(50% + ${offsetVh}vh)`,
                top: `${topVh}vh`,
              }}
            >
              <Badge helper={player} />
              {player.name}
            </li>
          )
        })}
      </ul>
      {document.fullscreenEnabled && (
        <button
          aria-label={full ? 'Exit fullscreen' : 'Enter fullscreen'}
          onClick={() =>
            full
              ? document.exitFullscreen()
              : document.documentElement.requestFullscreen()
          }
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d={
                full
                  ? 'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5'
                  : 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5'
              }
            />
          </svg>
        </button>
      )}
    </main>
  )
}
