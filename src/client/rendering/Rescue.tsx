import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { giftSites, patrols, rescue } from '../../game/content/rescue'
import { helpers } from '../../game/content/helpers'
import { sleigh } from '../../game/content/square'
import type { RescueScene } from '../../shared/lobby'
import { disposeModel } from './Elf'
import { shapes } from './shapes'

type SceneRef = RefObject<RescueScene | undefined>

// Build the entire supply once. Translate each gift's batch entries in place.
function presents() {
  const { add, finish } = shapes()
  for (let i = 0; i < giftSites.length; i++) {
    add('box', '#eb1039', 0, 0.45, 0, 0.92, 0.83, 0.92)
    add('box', '#ff2343', 0, 0.79, 0, 1, 0.21, 1)
    add('box', '#ffde53', 0, 0.46, 0, 0.2, 0.91, 1.02, 0, true)
    add('box', '#ffde53', 0, 0.46, 0, 1.02, 0.91, 0.2, 0, true)
    for (const s of [-1, 1])
      add('ball', '#ffde53', s * 0.17, 1, 0, 0.5, 0.24, 0.32, s * 0.65, true)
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
          data[base + 14] = gift.z
        }
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  }
  return { model, update }
}

function troublemaker() {
  const { add, finish } = shapes()
  add('shadow', '#341457', 0, 0.01, 0, 3, 2, 1)
  add('ball', '#6924ab', 0, 0.84, 0, 1.69, 1.62, 1.51)
  add('ball', '#301452', 0, 1.05, 0.43, 1.48, 0.92, 0.81)
  for (const s of [-1, 1]) {
    add('cone', '#883cec', s * 0.62, 1.48, 0, 0.7, 1, 0.8, -s * 0.54)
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

function Enemy({ scene, index }: { scene: SceneRef; index: number }) {
  const model = useMemo(troublemaker, [])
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

export function Rescue({ scene }: { scene: SceneRef }) {
  const gifts = useMemo(presents, [])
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
      const size = rescue.burstRadius * Math.sqrt(progress)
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
        <Enemy key={index} scene={scene} index={index} />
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
        <meshBasicMaterial color="#eaffff" />
      </instancedMesh>
    </>
  )
}
