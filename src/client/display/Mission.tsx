import type { Mission } from '../../shared/lobby'
import { giftWaves } from '../../game/content/rescue'
import { scenario } from '../../game/content/scenario'
import { Icon } from '../Badge'

export function MissionDisplay({
  mission,
  canReplay,
  replay,
  leave,
}: {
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
          <h2>{won ? 'Christmas saved!' : 'Good teamwork!'}</h2>
          <p>
            We loaded{' '}
            <b>
              {delivered} of {target}
            </b>{' '}
            presents.
          </p>
          <p>
            {won
              ? 'Santa can fly tonight!'
              : 'Try freezing the troublemakers for each other.'}
          </p>
          <button className="explore" disabled={!canReplay} onClick={replay}>
            Play again
          </button>
          <button className="explore secondary" onClick={leave}>
            Back to lobby · {seconds}s
          </button>
          {!canReplay && <p>Two helpers needed to replay</p>}
        </div>
      </section>
    )
  }
  return (
    <section key="mission" className="mission" aria-label="Christmas rescue">
      <div className="score" id="sleigh-score" aria-label="Sleigh progress">
        <Icon name="gift" />
        <div>
          <strong>
            {delivered} / {target}
          </strong>{' '}
          loaded
          <small>{giftWaves[mission.wave].title}</small>
          <progress value={delivered} max={target} aria-label="Gifts loaded" />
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
          : mission.wave === giftWaves.length - 1 &&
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
