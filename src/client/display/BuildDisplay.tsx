import { scenario } from '../../game/content/scenario'
import { sites } from '../../game/content/building'
import { helpers } from '../../game/content/helpers'
import type { BuildView } from '../../shared/lobby'
import { Badge } from '../Badge'
import { StructureIcon } from '../StructureIcon'

export function BuildDisplay({
  plan,
  ready,
  finish,
}: {
  plan: BuildView
  ready: boolean
  finish: () => void
}) {
  return (
    <section className="mission workshop" aria-label="Build together">
      <div className="build-title">
        Build together · {plan.placed.length} built
        <strong>{plan.seconds}s</strong>
      </div>
      <button disabled={!ready} onClick={finish}>
        Finish building
      </button>
      <div className="build-guide">
        <Badge helper={helpers[0]} />
        <div>
          <b>Holly</b> · {scenario.building.guide}
        </div>
        <StructureIcon kind="barrier" /> Turn patrols back
        <StructureIcon kind="lantern" /> Slow patrols
      </div>
      {sites.map(({ id }) => {
        const built = plan.placed.find((p) => p.site === id)
        const drafts = plan.previews.filter(
          (p) =>
            p.site === id &&
            (!built || (built.owner === p.owner && p.kind !== built.kind)),
        )
        const preview = drafts[0]
        const item = preview ?? built
        return (
          <div
            key={id}
            id={'site-' + id}
            className={'site ' + (preview ? 'preview' : built ? 'built' : '')}
          >
            {id}
            {item && (
              <Badge helper={helpers.find((h) => h.name === item.owner)!} />
            )}
            {drafts.length > 1
              ? '+' + (drafts.length - 1)
              : preview
                ? '?'
                : built
                  ? '✓'
                  : ''}
          </div>
        )
      })}
      <div className="mission-tip">
        {!plan.seconds
          ? 'Wake a phone to start the rescue.'
          : plan.seconds <= 5
            ? scenario.building.countdown
            : scenario.building.instructions}
      </div>
    </section>
  )
}
