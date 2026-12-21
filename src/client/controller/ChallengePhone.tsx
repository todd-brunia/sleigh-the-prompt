import { useState } from 'react'
import type { HelperName } from '../../game/content/helpers'
import type { QuestAction, QuestView } from '../../shared/quest'

export function ChallengePhone({
  q,
  name,
  send,
}: {
  q: QuestView
  name: HelperName
  send: (a: QuestAction) => void
}) {
  const [choice, setChoice] = useState('')
  const [hidden, hide] = useState(false)
  const game = q.game!
  const role = q.roles.indexOf(name)
  const player = q.roles.at(-1) === name
  const stop = q.stops[q.index].id
  const solo = q.roles.length === 1
  const study = stop === 'workshop' && solo && !hidden
  return (
    <>
      <b>
        {game.progress}
        {game.seconds !== undefined ? ' · ' + game.seconds + 's' : ''}
      </b>
      <p>
        {role < 0
          ? 'Coach ' + q.roles.join(' & ')
          : 'Your job • ' + game.jobs[role]}
      </p>
      {game.cue && !hidden && <div className="secret-cue">{game.cue}</div>}
      {game.ribbon && <div className="phone-ribbon">{game.ribbon}</div>}
      {game.hint && stop !== 'room' && <b>{game.hint}</b>}
      {player && stop === 'room' && (
        <>
          {q.choices.map((o) => (
            <button
              key={o.id}
              aria-pressed={choice === o.id}
              onClick={() => setChoice(o.id)}
            >
              {o.text}
            </button>
          ))}
          <button
            className="resume"
            disabled={!choice}
            onClick={() => send({ action: 'answer', choice })}
          >
            Lock in answer
          </button>
          {game.hint && <b>{game.hint}</b>}
          <div className="quick-help">
            {!game.hint && (
              <button onClick={() => send({ action: 'hint' })}>Hint</button>
            )}
            <button onClick={() => send({ action: 'reveal' })}>
              No expert? Reveal
            </button>
          </div>
        </>
      )}
      {player && stop === 'workshop' && (
        <>
          {!study && (
            <div className="quick-help">
              {q.choices.map((o) => (
                <button
                  key={o.id}
                  onClick={() => send({ action: 'shape', choice: o.id })}
                >
                  {o.text}
                </button>
              ))}
            </div>
          )}
          {solo && (
            <button onClick={() => hide(!hidden)}>
              {hidden ? 'See ribbon again' : 'Hide & wrap'}
            </button>
          )}
          {!game.hint && !study && (
            <button onClick={() => send({ action: 'hint' })}>
              Show one at a time
            </button>
          )}
        </>
      )}
      {game.beat && <div className="phone-beat">{game.beat}</div>}
      {player && stop === 'snowfield' && (
        <>
          {game.beat ? (
            <button
              className="resume swing"
              onClick={() => send({ action: 'swing' })}
            >
              Swing
            </button>
          ) : (
            q.choices.map((o) => (
              <button
                key={o.id}
                onClick={() => send({ action: 'lane', choice: o.id })}
              >
                {o.text}
              </button>
            ))
          )}
          {!game.assisted && (
            <button onClick={() => send({ action: 'assist' })}>
              Untimed swing
            </button>
          )}
        </>
      )}
    </>
  )
}
