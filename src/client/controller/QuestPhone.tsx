import { ChallengePhone } from './ChallengePhone'
import type { Helper } from '../../game/content/helpers'
import type { QuestView, QuestAction } from '../../shared/quest'
import { Badge } from '../Badge'
import './quest.css'

interface Props {
  q: QuestView
  send: (action: QuestAction) => void
}

export function QuestPhone({
  q,
  send,
  me,
  captain,
}: Props & { me: Helper; captain: boolean }) {
  const role = q.roles.includes(me.name) && !q.checked.includes(me.name)
  const voting = q.phase === 'vote'
  const vote = q.votes[me.name]
  return (
    <div
      className={
        q.game?.state === 'play' ? 'dispatch playing-stop' : 'dispatch'
      }
    >
      <strong>
        <Badge helper={me} />
        {me.label} · {captain ? 'Captain' : 'Team'} · {q.index + 1}/
        {q.stops.length}
      </strong>
      <h1>{q.heading}</h1>
      <p>{q.story}</p>
      <p className="dispatch-tip">{q.instruction}</p>
      {q.preview && <p>{q.preview}</p>}
      {!q.game && q.roles.length > 0 && (
        <p>
          {role
            ? 'Your turn!'
            : q.checked.includes(me.name)
              ? 'Address sent!'
              : 'Coach ' + q.roles.join(' & ') + ' from the couch.'}
        </p>
      )}
      {q.phase === 'pair' &&
        q.inventory
          .filter((i) => i.id === 'ribbon')
          .map((i) => <p key={i.id}>{i.text}</p>)}
      {q.phase === 'pair' && (
        <b>{q.inventory.find((item) => item.id === 'label')?.text}</b>
      )}
      <div className="office-actions">
        {role && q.phase === 'reader' && !q.choices.length && (
          <button className="resume" onClick={() => send({ action: 'light' })}>
            Light the lantern
          </button>
        )}
        {q.game?.state === 'play' && (
          <ChallengePhone
            key={
              q.run +
              '-' +
              q.index +
              '-' +
              q.game.progress +
              '-' +
              q.roles.join()
            }
            q={q}
            name={me.name}
            send={send}
          />
        )}
        {!q.game &&
          (voting || role) &&
          q.choices
            .filter((o) => !o.eliminated)
            .map((o) => (
              <button
                key={o.id}
                aria-pressed={voting ? vote === o.id : undefined}
                onClick={() =>
                  send({
                    action: voting
                      ? 'vote'
                      : q.phase === 'reader'
                        ? 'shape'
                        : 'check',
                    choice: o.id,
                  })
                }
              >
                {voting && <b>{o.id.toUpperCase()}</b>}
                {o.text}
              </button>
            ))}
        {role && <button onClick={() => send({ action: 'pass' })}>Pass</button>}
        {captain && q.canPreview && (
          <button disabled={!vote} onClick={() => send({ action: 'preview' })}>
            ❄ Preview my order once
          </button>
        )}
        {captain && voting && (
          <button
            className="resume"
            disabled={!vote}
            onClick={() => vote && send({ action: 'send', choice: vote })}
          >
            {vote ? 'Send order ' + vote.toUpperCase() : 'Pick an order first'}
          </button>
        )}
        {captain && q.next && (
          <button
            className="resume"
            onClick={() => send({ action: 'advance' })}
          >
            {q.next}
          </button>
        )}
        {captain && q.phase === 'complete' && (
          <button className="resume" onClick={() => send({ action: 'replay' })}>
            Play quest again
          </button>
        )}
        {!captain && !role && !voting && !q.roles.length && (
          <p>Follow the captain on TV.</p>
        )}
      </div>
    </div>
  )
}

export function QuestMenu({ q, invite, send }: Props & { invite: boolean }) {
  const skip =
    (q.game && !q.results[q.stops[q.index].id]) ||
    ['building', 'intro', 'rescue', 'pair'].includes(q.phase) ||
    (q.phase === 'reader' && !q.next)
  const exit = () => {
    if (window.confirm('End this quest and return everyone to the lobby?'))
      send({ action: 'exit' })
  }
  return (
    <>
      {q.phase === 'complete' && (
        <button className="quest-exit" onClick={exit}>
          Back to lobby
        </button>
      )}
      <details className="captain-menu">
        <summary>
          Captain ·{' '}
          {q.phase === 'building' ? 'Build controls' : 'Clues & controls'}
        </summary>
        <div className="captain-buttons">
          {q.phase === 'building' && (
            <button
              className="primary"
              onClick={() => send({ action: 'finish' })}
            >
              Finish building
            </button>
          )}
          <button
            onClick={() => send({ action: invite ? 'hideQR' : 'showQR' })}
          >
            {invite ? 'Hide QR' : 'Show QR on TV'}
          </button>
          {skip && (
            <button
              onClick={() => {
                if (
                  window.confirm(
                    q.phase === 'building'
                      ? 'Skip and discard all structures? Choose Finish building to keep them.'
                      : q.game
                        ? 'Skip all remaining turns in ' + q.stops[q.index].name +
                          '?' + (q.index === 3 ? ' For just one question, the selected helper can tap No expert? Reveal.' : ' To change players, use Pass instead.')
                        : 'Skip this task with help from Holly?',
                  )
                )
                  send({ action: 'skip' })
              }}
            >
              Skip task
            </button>
          )}
          {q.phase === 'vote' && (
            <button
              onClick={() => {
                if (
                  window.confirm(
                    'Let Holly send the solution and celebrate together?',
                  )
                )
                  send({ action: 'guide' })
              }}
            >
              Guided finish
            </button>
          )}
          {q.phase !== 'complete' && (
            <button onClick={exit}>Back to lobby</button>
          )}
        </div>
        <p>In the sleigh</p>
        {q.inventory.map((item) => (
          <div key={item.id}>{item.text}</div>
        ))}
      </details>
    </>
  )
}
