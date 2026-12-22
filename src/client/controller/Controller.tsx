import { QuestPhone, QuestMenu } from './QuestPhone'
import { Builder } from './Builder'
import { useCallback, useState } from 'react'
import { Captain } from './Captain'
import { useWakeLock } from './useWakeLock'
import { Snowburst } from './Snowburst'
import { Badge } from '../Badge'
import { useLobby } from '../network/useLobby'
import { Joystick } from './Joystick'
import './style.css'

export function Controller() {
  const {
    lobby,
    scenario,
    choices,
    questAction,
    selectScenario,
    joined,
    message,
    join,
    leave,
    steer,
    burst,
    build,
    help,
    recovering,
    visible,
    command,
  } = useLobby()
  const [floating, setFloating] = useState(() => {
    try {
      return sessionStorage.getItem('sleigh-floating') === 'true'
    } catch {
      return false
    }
  })
  function toggleStick() {
    setFloating(!floating)
    try {
      sessionStorage.setItem('sleigh-floating', String(!floating))
    } catch {
      // The in-memory choice still lasts until reload.
    }
  }
  const [keepAwake, setKeepAwake] = useState(false)
  const [wakeDenied, setWakeDenied] = useState(false)
  const wakeUnavailable = useCallback(() => {
    setKeepAwake(false)
    setWakeDenied(true)
  }, [])
  useWakeLock(Boolean(keepAwake && joined), wakeUnavailable)
  const { helpers, collectible: item } = scenario
  const me = helpers.find((helper) => helper.name === joined)
  const mission = lobby?.mission
  const quest = lobby?.quest
  const status = me && mission?.helpers[me.name]
  const online = Boolean(me && lobby?.online.includes(me.name) && visible)
  const asleep = online && me && lobby?.sleeping.includes(me.name)
  const captain = online && joined === lobby?.captain
  function snowburst() {
    burst()
    navigator.vibrate?.(28)
  }
  const full = lobby?.players.length === helpers.length

  return (
    <main
      className={
        online && lobby?.build
          ? 'phone building'
          : asleep
            ? 'phone reading'
            : online && me && mission && !mission.result
              ? 'phone playing rescuing'
              : online && me && lobby?.exploring
                ? 'phone playing'
                : quest && me
                  ? 'phone quest-phone'
                  : 'phone'
      }
    >
      <header>{quest ? quest.stops[quest.index].name : lobby?.legacy ? scenario.title : 'The Great Christmas Quest'}</header>
      <section
        aria-live={
          lobby?.build || (mission && !mission.result) ? 'off' : 'polite'
        }
      >
        {!lobby ? (
          <>
            <h1>{recovering ? 'Reconnecting…' : 'Connecting…'}</h1>
            {recovering && (
              <p>Keep this tab open. Your spot waits about two minutes.</p>
            )}
            <p>Stay on the same Wi-Fi as the TV.</p>
          </>
        ) : me && !online ? (
          <>
            <h1>{me.label} is resting</h1>
            <p>Waking up when your phone reconnects…</p>
          </>
        ) : me ? (
          <>
            {quest && !mission && !lobby.build ? (
              <QuestPhone
                q={quest}
                me={me}
                captain={captain}
                send={questAction}
              />
            ) : lobby.build ? (
              <Builder
                scenario={scenario}
                key={lobby.build.id}
                plan={lobby.build}
                me={me}
                send={build}
              />
            ) : mission?.result ? (
              <>
                <Badge helper={me} />
                <h1>
                  {mission.result === 'won' ? scenario.victory : 'Time’s up!'}
                </h1>
                <p>
                  Your team loaded {mission.delivered} of {mission.target}{' '}
                  {scenario.itemLabel(mission.target)}.
                </p>
                {!captain && <p>Watch the TV for another round.</p>}
              </>
            ) : asleep ? (
              <>
                <h1>{me.label} is sleeping</h1>
                <p>
                  You're safe.{' '}
                  {mission
                    ? 'The team clock keeps ticking!'
                    : 'Friends can still explore.'}
                </p>
                {mission && (
                  <strong>
                    {mission.delivered} of {mission.target}{' '}
                    {scenario.itemLabel(mission.target)} loaded together
                  </strong>
                )}
                <div className="help-steps">
                  {(mission ? scenario.guide : scenario.practice).map(
                    (step) => (
                      <div key={step.title}>
                        <span aria-hidden="true">{step.icon}</span>
                        <div>
                          <strong>{step.title}</strong>
                          <br />
                          {step.text}
                        </div>
                      </div>
                    ),
                  )}
                </div>
                <button className="resume" onClick={() => help(false)}>
                  Resume Playing
                </button>
              </>
            ) : lobby.exploring || mission ? (
              <>
                <h1>
                  <Badge helper={me} />
                  {me.label}
                </h1>
                {status ? (
                  <>
                    <p role="status" className="task">
                      {status.slowed
                        ? 'Bumped! Slow for a moment.'
                        : status.carrying
                          ? `Take your ${item.name} to the sleigh!`
                          : status.delivered
                            ? 'Delivered! Nice work!'
                            : mission?.loose === 0
                              ? 'Protect the carriers! Freeze patrols.'
                              : mission?.frozen
                                ? scenario.hints.thaw
                                : `Walk to a ${item.description}!`}
                    </p>
                    <div className="controls">
                      <Joystick helper={me} steer={steer} floating={floating} />
                      <Snowburst
                        label={scenario.ability.name}
                        seconds={status.cooldownSeconds}
                        floating={floating}
                        fire={snowburst}
                      />
                    </div>
                    <p>
                      {floating
                        ? 'Drag on the left. Tap the snowflake on the right.'
                        : scenario.hints.phone}
                    </p>
                  </>
                ) : (
                  <>
                    <p>Drag to move · Lift to stop</p>
                    <Joystick helper={me} steer={steer} floating={floating} />
                  </>
                )}
              </>
            ) : (
              <>
                <Badge helper={me} />
                <h1>You’re {me.label}!</h1>
                <p>Find your {me.symbol} on the TV.</p>
                <p>
                  {lobby.players.length} of {helpers.length} helpers in the
                  village
                </p>
                {captain ? (
                  <p>You’re the captain.</p>
                ) : (
                  <p>
                    {lobby.briefingPage !== undefined
                      ? scenario.briefing[lobby.briefingPage]
                      : (helpers.find((h) => h.name === lobby.captain)?.label ??
                          'Your captain') + ' can start from their phone.'}
                  </p>
                )}
                <div className="controller-settings">
                  <label>
                    <input
                      type="checkbox"
                      checked={floating}
                      onChange={toggleStick}
                    />{' '}
                    Floating joystick
                  </label>
                  {navigator.wakeLock && !wakeDenied && (
                    <label>
                      <input
                        type="checkbox"
                        checked={keepAwake}
                        onChange={(e) => setKeepAwake(e.target.checked)}
                      />{' '}
                      Keep screen awake
                    </label>
                  )}
                  {wakeDenied && (
                    <p>This browser couldn’t keep the screen awake.</p>
                  )}
                </div>
              </>
            )}
            {captain && quest && !asleep && (
              <QuestMenu
                key={quest.turn}
                q={quest}
                invite={lobby.invite}
                send={questAction}
              />
            )}
            {captain && !quest && (
              <Captain
                scenario={scenario}
                startQuest={(full) =>
                  questAction({ action: full ? 'family' : 'start' })
                }
                choices={choices}
                selectScenario={selectScenario}
                key={lobby.build ? 'building-captain' : 'captain'}
                lobby={lobby}
                command={command}
              />
            )}
            <div className="phone-actions">
              {!asleep && (lobby.exploring || (mission && !mission.result)) && (
                <button className="help" onClick={() => help(true)}>
                  Help
                </button>
              )}
              {!asleep && (lobby.exploring || (mission && !mission.result)) && (
                <button onClick={toggleStick}>
                  {floating ? 'Fixed stick' : 'Floating stick'}
                </button>
              )}
              {(!lobby.exploring && !mission) || asleep || mission?.result ? (
                <button className="leave" onClick={leave}>
                  Leave village
                </button>
              ) : null}
            </div>
          </>
        ) : full ? (
          <>
            <h1>Village full</h1>
            <p>
              All {helpers.length} helpers are here. Keep this page open to join
              when a spot opens.
            </p>
          </>
        ) : (
          <>
            <h1>Pick your helper</h1>
            <p>{message || 'Tap a badge to join the village.'}</p>
            <div className="choices">
              {helpers.map((helper) => {
                const taken = lobby.players.includes(helper.name)
                return (
                  <button
                    key={helper.name}
                    disabled={taken}
                    onClick={() => join(helper.name)}
                  >
                    <Badge helper={helper} />
                    <span>
                      {helper.label}
                      <small>{taken ? 'Taken' : helper.symbol}</small>
                    </span>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </section>
    </main>
  )
}
