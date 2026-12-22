import type { Helper, HelperName } from '../../game/content/helpers'
import type { QuestView } from '../../shared/quest'
import { Badge } from '../Badge'
import { Inspector, LanternTrail } from '../rendering/QuestArt'
import './quest.css'

export function QuestDisplay({
  q,
  helpers,
  captain,
}: {
  q: QuestView
  helpers: Helper[]
  captain?: HelperName
}) {
  const { phase } = q
  const end = phase === 'complete'
  const game = q.game
  const office =
    (game && game.state !== 'intro') ||
    ['reader', 'pair', 'vote'].includes(phase)
  const next = q.stops[q.index + 1]
  const captainLine = captain
    ? 'Captain ' +
      captain +
      ' · ' +
      (q.next ?? (end ? 'Replay or return to lobby' : 'Use your phone'))
    : 'Wake a phone to continue'
  if (phase === 'building' || phase === 'rescue')
    return (
      <div className="trail-progress">
        <b>
          {q.index + 1} / {q.stops.length} · {q.stops[q.index].name}
        </b>
        {phase === 'building'
          ? 'Next • Gift rescue'
          : q.index === 6
            ? 'Flour Puff • thaw cookies'
            : (q.results.square === 'success'
                ? 'Bright lantern'
                : 'Pocket lantern') + ' ✓'}
      </div>
    )

  return (
    <section
      className={
        'quest-tv' +
        (q.stops.length > 4 ? ' full-trail' : '') +
        (end ? ' finale' : '')
      }
      aria-label="Christmas quest"
    >
      <div className="quest-title">
        <small>✦ The Great Christmas Quest</small>
        <h2>{q.heading}</h2>
      </div>
      {!office ? (
        <>
          <LanternTrail q={q} />
          <div className="sleigh-bag">
            <b>In the sleigh</b>
            {q.inventory
              .slice(
                q.stops.length > 4 ? -2 : 0,
                q.stops.length > 4 ? undefined : end ? 3 : 4,
              )
              .map((item) => (
                <span key={item.id}>{item.text}</span>
              ))}
          </div>
          <div className="trail-story">
            <Inspector portrait={q.portrait} />
            <div>
              <b>
                {end
                  ? 'Special delivery'
                  : q.stops[q.index].name +
                    ' · ' +
                    (next ? 'Next up, ' + next.name : 'Last stop')}
              </b>
              <p>{q.story}</p>
            </div>
            <div>
              <p>{q.instruction}</p>
              {q.preview && <p>{q.preview}</p>}
              <b>{captainLine}</b>
            </div>
          </div>
          {end && (
            <span className="starlight" aria-hidden="true">
              {Array.from({ length: 32 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    left: 3 + ((i * 23) % 92) + '%',
                    bottom: 25 + ((i * 17) % 46) + '%',
                    animationDelay: (i % 7) * 0.2 + 's',
                    fontSize: 2 + (i % 5) + 'vh',
                  }}
                >
                  ✦
                </i>
              ))}
            </span>
          )}
        </>
      ) : (
        <div className={'dispatch-desk' + (game ? ' activity' : '')}>
          <div className="desk-story">
            <Inspector portrait={q.portrait} />
            <div>
              <b>
                {game
                  ? q.stops[q.index].name +
                    ' · ' +
                    game.progress +
                    (game.seconds !== undefined
                      ? ' · ' + game.seconds + 's'
                      : '')
                  : 'Dispatch office · ' +
                    (phase === 'reader' ? 1 : phase === 'pair' ? 2 : 3) +
                    ' / 3'}
              </b>
              <p>{q.story}</p>
            </div>
          </div>
          {!game && (
            <div className="desk-items">
              {q.inventory
                .slice(1)
                .filter((item) => item.id !== 'wishes')
                .map((item) => (
                  <span key={item.id}>{item.text}</span>
                ))}
            </div>
          )}
          {q.roles.length > 0 && (
            <div className="desk-roles">
              {q.roles.map((n, i) => (
                <span key={n}>
                  <Badge helper={helpers.find((h) => h.name === n)!} />
                  {n} {game?.jobs[i]} {q.checked.includes(n) ? '✓' : ''}
                </span>
              ))}
            </div>
          )}
          {game?.ribbon && <div className="wrap-strip">{game.ribbon}</div>}
          {game?.beat && (
            <div className="pitch-track" data-beat={game.beat}>
              <span>❄</span>
              <b>{game.beat}</b>
            </div>
          )}
          <strong>{q.instruction}</strong>
          {!!q.choices.length && (
            <div className="desk-choices">
              {q.choices.map((o) => (
                <div key={o.id} className={o.eliminated ? 'eliminated' : ''}>
                  {o.votes !== undefined && <b>{o.id.toUpperCase()}</b>}
                  <span>{o.text}</span>
                  {o.votes !== undefined && (
                    <small>
                      {o.eliminated
                        ? '×'
                        : o.votes + ' vote' + (o.votes === 1 ? '' : 's')}
                    </small>
                  )}
                </div>
              ))}
            </div>
          )}
          {game?.hint && <b>Hint • {game.hint}</b>}
          {game?.state !== 'play' && <b>{captainLine}</b>}
        </div>
      )}
    </section>
  )
}
