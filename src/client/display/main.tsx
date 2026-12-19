import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { helpers } from '../../game/content/helpers'
import { Onboarding } from './Onboarding'
import { MissionDisplay } from './Mission'
import { Badge, Icon } from '../Badge'
import { useLobby } from '../network/useLobby'
import { FrameStats } from '../rendering/FrameStats'
import { lineup, lobbyCamera } from '../rendering/lineup'
import { Canvas } from '@react-three/fiber'
import { Scene } from '../rendering/Scene'
import './style.css'

const showStats = new URLSearchParams(location.search).has('perf')

export function Display() {
  const { lobby, explore, positions, scene, startRescue } = useLobby(true)
  const mission = lobby?.mission
  const playing = Boolean(lobby?.exploring || mission)
  const [onboarding, setOnboarding] = useState<'guide' | 'briefing'>()
  function rescue() {
    setInvite(false)
    setOnboarding(undefined)
    startRescue()
  }
  const [invite, setInvite] = useState(false)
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
    <main className={playing ? 'exploring' : ''}>
      <div className="moon" />
      <Canvas
        dpr={1}
        camera={lobbyCamera}
        gl={{ antialias: true, alpha: true }}
        fallback={
          <p>Open in a WebGL 2 browser with hardware acceleration enabled.</p>
        }
      >
        <Scene
          players={players}
          positions={positions}
          playing={playing}
          rescueScene={mission ? scene : undefined}
        />
        {showStats && <FrameStats output={output} />}
      </Canvas>
      {!playing && (
        <h1>
          <span>Operation</span>Save Christmas
        </h1>
      )}
      {!playing && players.length >= 2 && (
        <p className="story">
          The Humbug scattered Santa’s presents!
          <br />
          Load the sleigh together in five minutes.
        </p>
      )}
      {showStats && <output ref={output} />}
      {onboarding && (
        <Onboarding
          mode={onboarding}
          close={() => setOnboarding(undefined)}
          start={rescue}
          canStart={players.length >= 2 && Boolean(lobby) && !playing}
        />
      )}
      {!playing && (
        <button className="how-to" onClick={() => setOnboarding('guide')}>
          ✦ How to play
        </button>
      )}
      {mission && (
        <MissionDisplay
          mission={mission}
          canReplay={players.length >= 2}
          replay={rescue}
          leave={() => explore(false)}
        />
      )}
      {playing && !mission?.result && (
        <nav>
          <button onClick={() => explore(false)}>‹ Lobby</button>
          <button onClick={() => setInvite(!invite)} aria-expanded={invite}>
            {invite ? 'Hide QR' : 'Invite'} · {players.length}/{helpers.length}
          </button>
        </nav>
      )}
      {(!playing || (invite && !mission?.result)) && (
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
          {!playing && lobby && (
            <>
              <button
                className="explore"
                disabled={players.length < 2}
                onClick={() => setOnboarding('briefing')}
              >
                Start rescue
              </button>
              <button
                className="explore secondary"
                disabled={players.length === 0}
                onClick={() => {
                  setInvite(false)
                  explore(true)
                }}
              >
                Explore village
              </button>
            </>
          )}
          {!playing && lobby && players.length === 1 && (
            <small className="join-hint">Rescue needs 2 helpers</small>
          )}
          {!playing && lobby && players.length === 0 && (
            <small className="join-hint">Pick a helper to start</small>
          )}
        </aside>
      )}
      <ul aria-label="Village helpers">
        {players.map((player, index) => {
          const asleep = lobby?.sleeping.includes(player.name)
          const status = mission?.helpers[player.name]
          const { offsetVh, topVh } = lineup(players.length, index)
          return (
            <li
              key={player.name + playing}
              data-carrying={status?.carrying || undefined}
              data-slowed={status?.slowed || undefined}
              id={`tag-${player.name}`}
              style={
                playing
                  ? undefined
                  : {
                      left: `calc(50% + ${offsetVh}vh)`,
                      top: `${topVh}vh`,
                    }
              }
            >
              <Badge helper={player} />
              <span>{player.name}</span>
              {asleep && <em aria-label="Sleeping">Zzz</em>}
              {status?.carrying && (
                <b aria-label="Carrying a gift">
                  <Icon name="gift" />
                </b>
              )}
              {!asleep && status?.slowed && <b aria-label="Slowed">!</b>}
              {!asleep &&
                status?.delivered &&
                !status.carrying &&
                !status.slowed && <b aria-label="Delivered">✓</b>}
            </li>
          )
        })}
      </ul>
      {document.fullscreenEnabled && (
        <button
          className="fullscreen"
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
