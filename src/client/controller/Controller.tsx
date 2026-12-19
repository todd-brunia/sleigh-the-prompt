import { helpers } from '../../game/content/helpers'
import { Badge } from '../Badge'
import { useLobby } from '../network/useLobby'
import { Joystick } from './Joystick'
import './style.css'

export function Controller() {
  const { lobby, joined, message, join, leave, steer } = useLobby()
  const me = helpers.find((helper) => helper.name === joined)
  const full = lobby?.players.length === helpers.length

  return (
    <main className={me && lobby?.exploring ? 'phone playing' : 'phone'}>
      <header>Save Christmas</header>
      <section aria-live="polite">
        {!lobby ? (
          <>
            <h1>Connecting…</h1>
            <p>Stay on the same Wi-Fi as the TV.</p>
          </>
        ) : me ? (
          <>
            {lobby.exploring ? (
              <>
                <h1>
                  <Badge helper={me} />
                  {me.name}
                </h1>
                <p>Drag to move · Lift to stop</p>
                <Joystick helper={me} steer={steer} />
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
                  Choose <strong>Explore village</strong> on the TV to start.
                </p>
              </>
            )}
            <button className="leave" onClick={leave}>
              Leave village
            </button>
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
