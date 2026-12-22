import { QuestDisplay } from './QuestDisplay'
import { About } from './About'
import { SoundControls } from './SoundControls'
import { BuildDisplay } from './BuildDisplay'
import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Onboarding } from './Onboarding'
import { MissionDisplay } from './Mission'
import { Badge, Icon } from '../Badge'
import { useLobby } from '../network/useLobby'
import { FrameStats } from '../rendering/FrameStats'
import { lineup, lobbyCamera } from '../rendering/lineup'
import { Canvas } from '@react-three/fiber'
import { Scene } from '../rendering/Scene'
import './style.css'

const options = new URLSearchParams(location.search)
const showStats = options.has('perf')
const light = options.has('light')

export function Display() {
  const { lobby, positions, scene, command, resetGame, scenario } = useLobby(true)
  const { helpers } = scenario
  const legacy = lobby?.legacy
  const mission = lobby?.mission
  const plan = lobby?.build
  const quest = lobby?.quest
  const square = Boolean(plan || lobby?.exploring || mission)
  const playing = square || !!quest
  const [guide, setGuide] = useState(false)
  const [about, setAbout] = useState(false)
  useEffect(() => {
    if (playing || lobby?.briefingPage !== undefined) setAbout(false)
  }, [playing, lobby?.briefingPage])
  const briefing = lobby?.briefingPage
  const invite = Boolean(lobby?.invite)
  const online = lobby?.online.length ?? 0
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
    <main className={square ? 'exploring' : ''}>
      <div className="moon" />
      <Canvas
        dpr={light ? 0.75 : 1}
        camera={lobbyCamera}
        gl={{ antialias: !light, alpha: true }}
        fallback={
          <p>Open in a WebGL 2 browser with hardware acceleration enabled.</p>
        }
      >
        <Scene
          scenario={scenario}
          players={quest && !square ? [] : players}
          positions={positions}
          playing={square}
          placed={plan?.placed ?? mission?.placed}
          previews={plan?.previews}
          rescueScene={mission ? scene : undefined}
        />
        {showStats && <FrameStats output={output} />}
      </Canvas>
      {!playing && (
        <h1>
          <span>{legacy ? 'Operation' : 'The Great'}</span>
          {legacy ? scenario.title : 'Christmas Quest'}
        </h1>
      )}
      {!playing && players.length > 0 && (
        <p className="story">
          {legacy ? scenario.story : 'One sleigh. Nine stops. Can we outsmart Inspector Ditto?'}
          <br />
          {legacy ? scenario.objective : 'No phone? Help with trivia, call pitches and solve the final order.'}
        </p>
      )}
      {showStats && <output ref={output} />}
      {(guide || briefing !== undefined) && !playing && (
        <Onboarding
          questGuide={!legacy}
          scenario={scenario}
          mode={briefing === undefined ? 'guide' : 'briefing'}
          key={briefing === undefined ? 'guide' : 'briefing'}
          close={() =>
            briefing === undefined ? setGuide(false) : command('cancel')
          }
          start={() => command('start')}
          turn={command}
          page={briefing}
          canStart={online > 0}
        />
      )}
      {about && !playing && briefing === undefined && (
        <About close={() => setAbout(false)} />
      )}
      {!playing && briefing === undefined && !guide && (
        <button className="about-button" onClick={() => setAbout(true)}>
          About the app
        </button>
      )}
      {!playing && (
        <button className="how-to" onClick={() => setGuide(true)}>
          ✦ How to play
        </button>
      )}
      {plan && (
        <BuildDisplay
          scenario={scenario}
          plan={plan}
          ready={online > 0}
          finish={quest ? undefined : () => command('finish')}
        />
      )}
      {mission && (
        <MissionDisplay
          scenario={scenario}
          mission={mission}
          canReplay={online > 0}
          replay={() => command('start')}
          leave={() => command('lobby')}
        />
      )}
      {quest && (
        <QuestDisplay q={quest} helpers={helpers} captain={lobby?.captain} />
      )}
      {playing && !quest && !mission?.result && (
        <nav>
          <button onClick={() => command('lobby')}>‹ Lobby</button>
          <button onClick={() => command('invite')} aria-expanded={invite}>
            {invite ? 'Hide QR' : 'Invite'} · {players.length}/{helpers.length}
          </button>
        </nav>
      )}
      {lobby && (playing || briefing !== undefined || players.length > 0) && (
        <button
          className="reset-game"
          onClick={() => {
            if (window.confirm('End this game and clear all player seats? Everyone will need to pick their character again.'))
              resetGame()
          }}
        >
          Reset game
        </button>
      )}
      {(!playing || (invite && !mission?.result)) && (
        <aside aria-label="Join the village">
          {!lobby ? (
            'Connecting to village… Check the host and Wi-Fi.'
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
          {!playing && lobby?.customQuest && <small>Family pack loaded</small>}
          {!playing && legacy && (
            <>
              <button
                className="explore"
                disabled={online === 0}
                onClick={() => command('briefing')}
              >
                Start rescue
              </button>
              <button
                className="explore secondary"
                disabled={online === 0}
                onClick={() => command('practice')}
              >
                Explore village
              </button>
            </>
          )}
          {!playing && lobby?.captain && (
            <small className="join-hint">
              Captain {helpers.find((h) => h.name === lobby.captain)?.label} can
              start from their phone
            </small>
          )}
          {!playing && online === 1 && (
            <small className="join-hint">Play solo or invite friends</small>
          )}
          {!playing && online === 0 && players.length > 0 && (
            <small className="join-hint">Wake a phone to start</small>
          )}
          {!playing && lobby && players.length === 0 && (
            <small className="join-hint">Pick a helper to start</small>
          )}
        </aside>
      )}
      <ul aria-label="Village helpers">
        {!plan &&
          (!quest || square) &&
          players.map((player, index) => {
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
                <span>{player.label}</span>
                {asleep && <em aria-label="Sleeping">Zzz</em>}
                {status?.carrying && (
                  <b aria-label={'Carrying a ' + scenario.collectible.name}>
                    <Icon name={scenario.collectible.style} />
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
      <SoundControls lobby={lobby} />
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
