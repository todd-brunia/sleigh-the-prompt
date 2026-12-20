import type { Mission } from '../../shared/lobby'
import type { Adventure } from '../adventure'
import { Icon } from '../Badge'

export function MissionDisplay({
  scenario,
  mission,
  canReplay,
  replay,
  leave,
}: {
  scenario: Adventure
  mission: Mission
  canReplay: boolean
  replay: () => void
  leave: () => void
}) {
  const { seconds, delivered, target, result } = mission
  if (result) {
    const won = result === 'won'
    return (
      <section
        key="result"
        className={won ? 'result won' : 'result'}
        aria-live="polite"
      >
        {won && (
          <span className="starlight" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: (i < 12 ? 2 : 78) + ((i * 7) % 20) + '%',
                  bottom: 3 + ((i * 17) % 62) + '%',
                  animationDelay: ((i * 13) % 23) / 10 + 's',
                  fontSize: 2 + (i % 4) + 'vh',
                }}
              >
                ✦
              </i>
            ))}
          </span>
        )}
        <div>
          <strong>
            ✦ &nbsp; {won ? 'Sleigh ready for takeoff' : 'Time’s up'} &nbsp; ✦
          </strong>
          <h2>{won ? scenario.victory : 'Let’s try again!'}</h2>
          <p>
            We loaded{' '}
            <b>
              {delivered} of {target}
            </b>{' '}
            {scenario.itemLabel(target)}.
          </p>
          <p>
            {won
              ? scenario.ending
              : mission.frozen
                ? `Next time, use ${scenario.ability.name} close to the ice.`
                : delivered
                  ? `Try ${scenario.ability.name} to freeze patrols on the way back.`
                  : `Walk into a ${scenario.collectible.name}, then follow the gold outline to the sleigh.`}
          </p>
          <button className="explore" disabled={!canReplay} onClick={replay}>
            Play again
          </button>
          <button className="explore secondary" onClick={leave}>
            Back to lobby · {seconds}s
          </button>
          {!canReplay && <p>Wake a phone to replay</p>}
        </div>
      </section>
    )
  }
  const carrying = Object.values(mission.helpers).some(
    (helper) => helper.carrying,
  )
  return (
    <section key="mission" className="mission" aria-label="Christmas rescue">
      <div key={mission.wave} className="wave-title" role="status">
        <b>
          {mission.wave + 1} / {scenario.waves.length}
        </b>
        {scenario.waves[mission.wave].title}
      </div>
      <div className="score" id="sleigh-score" aria-label="Sleigh progress">
        <Icon name={scenario.collectible.style} />
        <div>
          <strong key={delivered}>
            {delivered} / {target}
          </strong>{' '}
          loaded
          <small>{scenario.waves[mission.wave].title}</small>
          <progress
            value={delivered}
            max={target}
            aria-label={scenario.collectible.plural + ' loaded'}
          />
        </div>
      </div>
      <div className={'clock' + (seconds <= 30 ? ' urgent' : '')}>
        <strong>
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
        </strong>{' '}
        left
      </div>
      <div className="mission-tip">
        {seconds <= 30
          ? scenario.hints.urgent
          : mission.frozen > 0 && !carrying
            ? scenario.hints.finale
            : carrying
              ? scenario.hints.carrying
              : delivered
                ? scenario.hints.progress
                : scenario.hints.start}
      </div>
    </section>
  )
}
