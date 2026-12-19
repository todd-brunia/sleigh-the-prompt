import { scenario } from '../../game/content/scenario'
import { helpers } from '../../game/content/helpers'
import { Badge, Icon } from '../Badge'
import { useLobby } from '../network/useLobby'
import { Joystick } from './Joystick'
import './style.css'

export function Controller() {
  const { lobby, joined, message, join, leave, steer, burst, help } = useLobby()
  const me = helpers.find((helper) => helper.name === joined)
  const mission = lobby?.mission
  const status = me && mission?.helpers[me.name]
  const asleep = me && lobby?.sleeping.includes(me.name)
  const full = lobby?.players.length === helpers.length

  return (
    <main
      className={
        asleep
          ? 'phone reading'
          : me && mission && !mission.result
            ? 'phone playing rescuing'
            : me && lobby?.exploring
              ? 'phone playing'
              : 'phone'
      }
    >
      <header>Save Christmas</header>
      <section aria-live={mission && !mission.result ? 'off' : 'polite'}>
        {!lobby ? (
          <>
            <h1>Connecting…</h1>
            <p>Stay on the same Wi-Fi as the TV.</p>
          </>
        ) : me ? (
          <>
            {mission?.result ? (
              <>
                <Badge helper={me} />
                <h1>
                  {mission.result === 'won' ? 'Christmas saved!' : 'Time’s up!'}
                </h1>
                <p>
                  Your team loaded {mission.delivered} of {mission.target}{' '}
                  presents.
                </p>
                <p>Watch the TV for another round.</p>
              </>
            ) : asleep ? (
              <>
                <h1>{me.name} is sleeping</h1>
                <p>
                  You're safe.{' '}
                  {mission
                    ? 'The team clock keeps ticking!'
                    : 'Friends can still explore.'}
                </p>
                {mission && (
                  <strong>
                    {mission.delivered} of {mission.target} gifts loaded
                    together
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
                  {me.name}
                </h1>
                {status ? (
                  <>
                    <p role="status" className="task">
                      {status.slowed
                        ? 'Bumped! Slow for a moment.'
                        : status.carrying
                          ? 'Take your gift to the sleigh!'
                          : status.delivered
                            ? 'Delivered! Nice work!'
                            : 'Walk to a red gift!'}
                    </p>
                    <div className="controls">
                      <Joystick helper={me} steer={steer} />
                      <button
                        className="burst"
                        disabled={status.cooldownSeconds > 0}
                        onPointerDown={(event) => {
                          if (event.button === 0) burst()
                        }}
                        onClick={(event) => {
                          if (event.detail === 0) burst()
                        }}
                      >
                        <Icon name="snowflake" />
                        Snowburst
                        <small>
                          {status.cooldownSeconds
                            ? status.cooldownSeconds + 's'
                            : 'Ready'}
                        </small>
                      </button>
                    </div>
                    <p>{scenario.hints.phone}</p>
                  </>
                ) : (
                  <>
                    <p>Drag to move · Lift to stop</p>
                    <Joystick helper={me} steer={steer} />
                  </>
                )}
              </>
            ) : (
              <>
                <Badge helper={me} />
                <h1>You’re {me.name}!</h1>
                <p>Find your {me.symbol} on the TV.</p>
                <p>
                  {lobby.players.length} of {helpers.length} helpers in the
                  village
                </p>
                <p>
                  Explore together or choose <strong>Start rescue</strong> on
                  the TV with two or more helpers.
                </p>
              </>
            )}
            <div className="phone-actions">
              {!asleep && (lobby.exploring || (mission && !mission.result)) && (
                <button className="help" onClick={() => help(true)}>
                  Help
                </button>
              )}
              <button className="leave" onClick={leave}>
                Leave village
              </button>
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
                      {helper.name}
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
