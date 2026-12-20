import type { Adventure } from '../adventure'
import { useState } from 'react'
import { building, type Structure } from '../../game/content/building'
import type { Helper } from '../../game/content/helpers'
import type { BuildIntent, BuildView } from '../../shared/lobby'
import { Badge } from '../Badge'
import { StructureIcon } from '../StructureIcon'

export function Builder({
  scenario,
  plan,
  me,
  send,
}: {
  scenario: Adventure
  plan: BuildView
  me: Helper
  send: (intent: BuildIntent) => void
}) {
  const ownerLabel = (name: Helper['name']) =>
    scenario.helpers.find((h) => h.name === name)!.label
  const built = plan.placed.find((p) => p.owner === me.name)
  const preview = plan.previews.find((p) => p.owner === me.name)
  const [kind, choose] = useState<Structure>(
    preview?.kind ?? built?.kind ?? 'barrier',
  )
  const site = preview?.site ?? built?.site
  const taken = plan.placed.find((p) => p.site === site && p.owner !== me.name)
  const changed =
    preview &&
    preview.kind === kind &&
    (preview.site !== built?.site || preview.kind !== built?.kind)
  const locked = plan.seconds === 0
  const select = (kind: Structure, site?: number) => {
    choose(kind)
    if (site) send({ id: plan.id, action: 'preview', site, kind })
  }
  return (
    <div className="builder">
      <h1>
        <Badge helper={me} />
        {me.label} · {plan.seconds}s
      </h1>
      <p>Pick a tool. Tap a number to preview.</p>
      <div className="tools">
        {(['barrier', 'lantern'] as const).map((tool) => (
          <button
            key={tool}
            aria-pressed={kind === tool}
            disabled={locked}
            onClick={() => select(tool, site)}
          >
            <StructureIcon kind={tool} />
            {scenario.structures[tool].label}
            <small>{scenario.structures[tool].effect}</small>
          </button>
        ))}
      </div>
      <div className="pads" aria-label="Building sites" role="group">
        {building.rows.map((row) => (
          <div key={row[0].id}>
            {row.map(({ id }) => {
              const occupant = plan.placed.find((p) => p.site === id)
              const icon = id === site && !taken ? kind : occupant?.kind
              return (
                <button
                  key={id}
                  aria-pressed={site === id}
                  aria-label={
                    'Site ' +
                    id +
                    (occupant
                      ? ' · ' +
                        ownerLabel(occupant.owner) +
                        ' · ' +
                        scenario.structures[occupant.kind].label
                      : '')
                  }
                  disabled={
                    locked || Boolean(occupant && occupant.owner !== me.name)
                  }
                  onClick={() => select(kind, id)}
                >
                  {id}
                  {icon && <StructureIcon kind={icon} />}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="confirm">
        <strong role="status">
          {locked
            ? 'Rescue starting…'
            : taken
              ? ownerLabel(taken.owner) + ' built here! Try another number.'
              : changed
                ? 'Preview · ' + scenario.structures[kind].label + ' at ' + site
                : built
                  ? '✓ Built at ' + built.site + '! Tap to move or change.'
                  : `${scenario.helpers[0].label} says “${scenario.building.guide}”`}
        </strong>
        <button
          className="resume"
          disabled={locked || !changed || !!taken}
          onClick={() => {
            if (preview)
              send({
                id: plan.id,
                action: 'place',
                site: preview.site,
                kind: preview.kind,
              })
          }}
        >
          {built ? 'Replace mine' : 'Build'}
          {changed && !taken ? ' at ' + site : ''}
        </button>
      </div>
    </div>
  )
}
