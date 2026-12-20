import { useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { sites, type Placement } from '../../game/content/building'
import { patrols } from '../../game/content/rescue'
import { shapes } from './shapes'
import { disposeModel } from './Elf'

function structures(
  lanternRadius: number,
  placed: Placement[],
  previews?: Placement[],
) {
  const { add, group, finish } = shapes()
  if (previews) {
    // Trace the same closed paths the simulation uses, including later waves.
    for (const route of patrols)
      route.forEach((start, i) => {
        const end = route[(i + 1) % route.length]
        const count = Math.ceil(
          Math.hypot(end.x - start.x, end.z - start.z) / 0.45,
        )
        for (let j = 0; j < count; j++) {
          const t = j / count
          add(
            'pole',
            '#67359d',
            start.x + (end.x - start.x) * t,
            0.026,
            start.z + (end.z - start.z) * t,
            0.17,
            0.028,
            0.17,
            0,
            true,
          )
        }
      })
  }
  for (const { id, x, z } of sites) {
    const built = placed.find((p) => p.site === id)
    const draft = previews?.find(
      (p) => p.site === id && (!built || p.owner === built.owner),
    )
    const item = draft ?? built
    if (!item) continue
    const ghost = draft && draft.kind !== built?.kind
    const snow = '#fff8eb'
    const red = ghost ? '#2184bb' : '#e31d43'
    const pine = ghost ? '#2184bb' : '#123c4d'
    const glow = ghost ? '#93ffff' : '#ffce47'
    group(x, 0, z, 0, 1, () => {
      add('shadow', '#463063', 0, 0.016, 0, 2.8, 2, 1)
      if (item.kind === 'barrier') {
        for (const side of [-1, 1]) {
          for (let j = 0; j < 6; j++)
            add(
              'pole',
              j % 2 ? snow : red,
              side * 0.63,
              0.1 + j * 0.19,
              0,
              0.22,
              0.2,
              0.22,
              0,
              true,
            )
          for (let j = 0; j <= 6; j++) {
            const angle = (Math.PI * j) / 6
            add(
              'ball',
              j % 2 ? snow : red,
              side * (0.86 - 0.23 * Math.cos(angle)),
              1.14 + 0.23 * Math.sin(angle),
              0,
              0.27,
              0.27,
              0.27,
              0,
              true,
            )
          }
        }
        for (const y of [0.34, 0.79]) {
          add('box', snow, 0, y, 0, 1.22, 0.2, 0.16, 0, true)
          for (const a of [-0.42, 0, 0.42])
            add('box', red, a, y, 0, 0.2, 0.21, 0.17, -0.32, true)
        }
      } else {
        add('pole', pine, 0, 0.12, 0, 0.84, 0.24, 0.84)
        add('pole', pine, 0, 0.42, 0, 0.22, 0.6, 0.22)
        add('pole', pine, 0, 0.65, 0, 0.72, 0.13, 0.72)
        add('box', glow, 0, 1, 0, 0.52, 0.62, 0.52, 0, true)
        for (const a of [-0.28, 0.28])
          add('box', pine, a, 1, 0.25, 0.07, 0.68, 0.07)
        add('cone', pine, 0, 1.47, 0, 1.1, 0.42, 1.1)
        add('cone', snow, 0, 1.56, 0, 0.94, 0.35, 0.94)
        add('ball', glow, 0, 1.82, 0, 0.25, 0.25, 0.25, 0, true)
        add('halo', glow, 0, 1, 0.34, 3.6, 3.6, 1)
        for (let j = 0; j < 48; j++) {
          const a = (Math.PI * j) / 24
          const r = lanternRadius
          add(
            'pole',
            glow,
            r * Math.cos(a),
            0.038,
            r * Math.sin(a),
            0.12,
            0.024,
            0.12,
            0,
            true,
          )
        }
      }
    })
  }
  return finish()
}

export function Structures({
  lanternRadius,
  placed,
  previews,
}: {
  lanternRadius: number
  placed: Placement[]
  previews?: Placement[]
}) {
  const model = useMemo(
    () => structures(lanternRadius, placed, previews),
    [lanternRadius, placed, previews],
  )
  useEffect(() => () => disposeModel(model), [model])
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const buildingNow = !!previews
  useEffect(() => {
    if (!buildingNow) return
    for (const { id, x, z } of sites) {
      const label = document.getElementById('site-' + id)
      if (!label) continue
      const p = new Vector3(x, 0, z).project(camera)
      label.style.left = (p.x + 1) * 50 + '%'
      label.style.top = (1 - p.y) * 50 + '%'
    }
  }, [camera, size, buildingNow])
  return <primitive object={model} />
}
