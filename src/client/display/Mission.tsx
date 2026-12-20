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
      <section key="result" className="result">
        <div>
          <strong>
            ✦ &nbsp; {won ? 'Sleigh ready for takeoff' : 'Time’s up'} &nbsp; ✦
          </strong>
          <h2>{won ? scenario.victory : 'Good effort!'}</h2>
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
              : `Try freezing patrols with ${scenario.ability.name}.`}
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
  return (
    <section key="mission" className="mission" aria-label="Christmas rescue">
      <div className="score" id="sleigh-score" aria-label="Sleigh progress">
        <Icon name={scenario.collectible.style} />
        <div>
          <strong>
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
          : scenario.waves[mission.wave].frozen &&
              !Object.values(mission.helpers).some((helper) => helper.carrying)
            ? scenario.hints.finale
            : Object.values(mission.helpers).some((helper) => helper.carrying)
              ? scenario.hints.carrying
              : delivered
                ? scenario.hints.progress
                : scenario.hints.start}
      </div>
    </section>
  )
}
