import { building, sites, type Placement } from '../content/building.ts'
import type { HelperName } from '../content/helpers.ts'

export interface Preparation {
  id: number
  deadline: number
  previews: Placement[]
  placed: Placement[]
}

export function prepare(id: number, now: number): Preparation {
  return { id, deadline: now + building.durationMs, previews: [], placed: [] }
}

// Keep previews advisory. A replacement only releases the old site after
// validation, even if two phones confirm the same site on the same tick.
export function build(
  plan: Preparation,
  owner: HelperName,
  request: unknown,
  now: number,
): Preparation {
  if (
    now >= plan.deadline ||
    !request ||
    typeof request !== 'object' ||
    !('id' in request) ||
    request.id !== plan.id ||
    !('site' in request) ||
    !sites.some((s) => s.id === request.site) ||
    typeof request.site !== 'number' ||
    !('kind' in request) ||
    (request.kind !== 'barrier' && request.kind !== 'lantern') ||
    !('action' in request)
  )
    return plan
  const { site, kind, action } = request
  const placement: Placement = { site, kind, owner }
  const previews = plan.previews.filter((p) => p.owner !== owner)
  if (action === 'preview')
    return { ...plan, previews: [...previews, placement] }
  if (plan.placed.some((p) => p.site === site && p.owner !== owner)) return plan
  if (
    action !== 'place' ||
    !plan.previews.some(
      (p) => p.owner === owner && p.site === site && p.kind === kind,
    )
  )
    return plan
  return {
    ...plan,
    previews,
    placed: [...plan.placed.filter((p) => p.owner !== owner), placement],
  }
}
