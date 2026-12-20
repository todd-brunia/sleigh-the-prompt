import type { Scenario } from '../../game/content/schema'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { drawCollectible } from './collectible'
import { giftSites, patrols, rescue } from '../../game/content/rescue'
import { helpers } from '../../game/content/helpers'
import { sleigh } from '../../game/content/square'
import type { RescueScene } from '../../shared/lobby'
import { disposeModel } from './Elf'
import { shapes } from './shapes'

type SceneRef = RefObject<RescueScene | undefined>

// Build the entire supply once. Translate each gift's batch entries in place.
function presents(item: Scenario['collectible']) {
  const parts = shapes()
  const { add, finish } = parts
  for (let i = 0; i < giftSites.length; i++) {
    parts.group(0, item.style === 'cookie' ? 0.67 : 0.5, 0, 0, 1, () =>
      drawCollectible(parts, item),
    )
    add('shadow', '#75314a', 0, 0.01, 0, 2.8, 2.8, 1)
  }
  const model = finish()
  const batches = model.children.map((child) => {
    const mesh = child as T.InstancedMesh
    mesh.frustumCulled = false
    const parts = mesh.count / giftSites.length
    const offsets = mesh.instanceMatrix.array.slice(0, parts * 16)
    return { mesh, parts, offsets }
  })
  function update(gifts: RescueScene['gifts'], t: number) {
    for (const { mesh, parts, offsets } of batches) {
      mesh.count = gifts.length * parts
      const data = mesh.instanceMatrix.array
      for (const [i, gift] of gifts.entries()) {
        const lift =
          mesh.name === 'shadow' ? 0 : 0.19 + 0.12 * Math.sin(t * 3 + i)
        for (let j = 0; j < parts; j++) {
          const base = (i * parts + j) * 16
          data[base + 12] = gift.x + offsets[j * 16 + 12]
          data[base + 13] = lift + offsets[j * 16 + 13]
          data[base + 14] = gift.z + offsets[j * 16 + 14]
        }
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  return { model, update }
}

function troublemaker({ color, accent, style, details }: Scenario['enemy']) {
  const { add, finish, decorate } = shapes()
  decorate(details)
  add('shadow', '#341457', 0, 0.01, 0, 3, 2, 1)
  if (style === 'vacuum') {
    add('pole', '#1d2441', 0, 0.36, 0, 1.9, 0.42, 1.9)
    add('pole', color, 0, 0.68, 0, 1.93, 0.4, 1.93)
    add('ball', color, 0, 1, 0, 1.7, 1.35, 1.68)
    add('box', '#171632', 0, 1.12, 0.67, 1.28, 0.56, 0.36)
    add('pole', '#243353', 0, 1.73, 0, 0.09, 0.54, 0.09)
    add('ball', accent, 0, 1.99, 0, 0.35, 0.35, 0.35, 0, true)
    for (const side of [-1, 1]) {
      add(
        'box',
        '#fff7a3',
        side * 0.31,
        1.13,
        0.87,
        0.33,
        0.18,
        0.06,
        side * 0.33,
        true,
      )
      add('ball', '#27374c', side * 0.85, 0.29, 0, 0.42, 0.65, 0.67)
      add('ball', accent, side * 0.85, 0.7, 0.24, 0.35)
    }
    add('box', '#20253c', 0, 0.4, 0.94, 1.16, 0.4, 0.38)
    for (const x of [-0.38, -0.19, 0, 0.19, 0.38])
      add('box', accent, x, 0.4, 1.14, 0.08, 0.24, 0.05, 0, true)
    return finish()
  }
  add('ball', color, 0, 0.84, 0, 1.69, 1.62, 1.51)
  add('ball', '#301452', 0, 1.05, 0.43, 1.48, 0.92, 0.81)
  for (const s of [-1, 1]) {
    add('cone', accent, s * 0.62, 1.48, 0, 0.7, 1, 0.8, -s * 0.54)
    add('ball', '#381249', s * 0.4, 0.2, 0.12, 0.6, 0.45, 0.8)
    add(
      'ball',
      '#ffee71',
      s * 0.28,
      1.17,
      0.79,
      0.43,
      0.25,
      0.2,
      s * 0.38,
      true,
    )
    add('cone', '#fffbed', s * 0.18, 0.71, 0.7, 0.2, 0.29, 0.17, Math.PI)
  }
  return finish()
}

function Enemy({
  scene,
  index,
  variant,
}: {
  scene: SceneRef
  index: number
  variant: Scenario['enemy']
}) {
  const model = useMemo(() => troublemaker(variant), [variant])
  const ice = useRef<T.Mesh>(null)
  const root = useRef<T.Group>(null)
  useEffect(() => () => disposeModel(model), [model])
  useFrame(({ clock }, dt) => {
    const enemy = scene.current?.enemies[index]
    const group = root.current!
    if (!enemy) {
      group.visible = false
      return
    }
    const blend = group.visible ? 1 - Math.exp(-19 * dt) : 1
    group.visible = true
    group.position.x += (enemy.x - group.position.x) * blend
    group.position.z += (enemy.z - group.position.z) * blend
    ice.current!.visible = enemy.stunned
    model.rotation.z = enemy.stunned
      ? 0.35
      : Math.sin(clock.elapsedTime * 10) * 0.08
    model.rotation.x = -0.32
  })
  return (
    <group ref={root}>
      <primitive object={model} />
      <mesh position-y={1} ref={ice}>
        <icosahedronGeometry args={[1.27, 0]} />
        <meshBasicMaterial transparent opacity={0.58} color="#65efff" />
      </mesh>
    </group>
  )
}

function goalOutline() {
  const shape = new T.Shape()
  const w = sleigh.width / 2,
    d = sleigh.depth / 2
  function trace(path: T.Path, r: number) {
    path.absarc(w, d, r, 0, Math.PI / 2, false)
    path.absarc(-w, d, r, Math.PI / 2, Math.PI, false)
    path.absarc(-w, -d, r, Math.PI, Math.PI * 1.5, false)
    path.absarc(w, -d, r, Math.PI * 1.5, Math.PI * 2, false)
    path.closePath()
  }
  trace(shape, rescue.deliveryMargin)
  const hole = new T.Path()
  trace(hole, rescue.deliveryMargin - 0.17)
  shape.holes.push(hole)
  return shape
}

export function Rescue({
  scene,
  scenario,
}: {
  scene: SceneRef
  scenario: Scenario
}) {
  const gifts = useMemo(
    () => presents(scenario.collectible),
    [scenario.collectible],
  )
  const goal = useMemo(goalOutline, [])
  const ice = useRef<T.InstancedMesh>(null)
  const score = useRef<HTMLElement | null>(null)
  const anchor = useMemo(() => new T.Vector3(), [])
  const last = useRef('')
  const rings = useRef<T.InstancedMesh>(null)
  const scale = useMemo(() => new T.Vector3(), [])
  const matrix = useMemo(() => new T.Matrix4(), [])
  useEffect(() => () => disposeModel(gifts.model), [gifts])
  useFrame(({ clock, camera, size }) => {
    const element = score.current?.isConnected
      ? score.current
      : (score.current = document.getElementById('sleigh-score'))
    if (element) {
      // Keep the score above badges even when the rear patrol lane fills up.
      anchor.set(sleigh.x, 8.1, sleigh.z).project(camera)
      const x = Math.round(((anchor.x + 1) * size.width) / 2)
      const y = Math.round(((1 - anchor.y) * size.height) / 2)
      const transform = `translate3d(${x}px,${y}px,0) translate(-50%,-100%)`
      if (last.current !== transform || element.style.transform !== transform) {
        element.style.transform = transform
        last.current = transform
      }
    }
    const world = scene.current
    gifts.update(world?.gifts ?? [], clock.elapsedTime)
    const shells = ice.current!
    let frozen = 0
    for (const gift of world?.gifts ?? []) {
      if (!gift.frozen) continue
      shells.setMatrixAt(frozen++, matrix.makeTranslation(gift.x, 0.72, gift.z))
    }
    shells.count = frozen
    if (frozen) shells.instanceMatrix.needsUpdate = true
    const mesh = rings.current!
    mesh.count = world?.bursts.length ?? 0
    world?.bursts.forEach(({ progress, x, z }, i) => {
      const size = scenario.ability.radius * Math.sqrt(progress)
      matrix
        .makeRotationX(-Math.PI / 2)
        .scale(scale.setScalar(size))
        .setPosition(x, 0.18, z)
      mesh.setMatrixAt(i, matrix)
    })
    if (mesh.count) mesh.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <primitive object={gifts.model} />
      <instancedMesh
        ref={ice}
        args={[undefined, undefined, giftSites.length]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[0.95, 0]} />
        <meshBasicMaterial
          transparent
          opacity={0.68}
          color="#8beeff"
          depthWrite={false}
        />
      </instancedMesh>
      {patrols.map((_, index) => (
        <Enemy
          variant={scenario.enemy}
          key={index}
          scene={scene}
          index={index}
        />
      ))}
      <mesh position={[sleigh.x, 0.02, sleigh.z]} rotation-x={-Math.PI / 2}>
        <shapeGeometry args={[goal]} />
        <meshBasicMaterial color="#ffcc27" />
      </mesh>
      <instancedMesh
        ref={rings}
        args={[undefined, undefined, helpers.length]}
        frustumCulled={false}
      >
        <ringGeometry args={[0.9, 1, 48]} />
        <meshBasicMaterial color={scenario.ability.color} />
      </instancedMesh>
    </>
  )
}
