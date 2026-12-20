import type { Scenario } from '../../game/content/schema'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import type { Helper } from '../../game/content/helpers'
import type { Positions, RescueScene } from '../../shared/lobby'
import { lineup, lobbyCamera } from './lineup'
import { shapes } from './shapes'
import { drawCollectible } from './collectible'
import { helper } from './village'

export function disposeModel(group: T.Group) {
  for (const part of group.children) {
    if (part instanceof T.InstancedMesh) {
      part.dispose()
      part.geometry.dispose()
      part.material.map?.dispose()
      part.material.dispose()
    }
  }
}

export function Elf({
  item,
  player,
  index,
  count,
  positions,
  rescueScene,
}: {
  item?: Scenario['collectible']
  player?: Helper
  index: number
  count: number
  positions?: RefObject<Positions>
  rescueScene?: RefObject<RescueScene | undefined>
}) {
  const { x, z, scale } = lineup(count, index)
  const yaw = count > 8 ? -Math.atan2(x, lobbyCamera.position[2] - z) : 0.25
  const cargo = useRef<T.Group>(null)
  const pickupAnimation = useRef({ seconds: 0, active: false })
  const root = useRef<T.Group>(null)
  const elf = useMemo(
    () => helper(player?.color, player?.style, player?.details),
    [player],
  )
  const parcelModel = useMemo(() => {
    if (!rescueScene || !item) return
    const parts = shapes()
    drawCollectible(parts, item, true)
    return parts.finish()
  }, [rescueScene, item])
  useEffect(
    () => () => {
      if (parcelModel) disposeModel(parcelModel)
    },
    [parcelModel],
  )
  const shadow = useMemo(() => {
    const { add, finish } = shapes()
    add('shadow', '#182457', 0, 0.002, 0, 3.7, 2.3, 1)
    return finish()
  }, [])
  useEffect(() => () => disposeModel(elf), [elf])
  useEffect(() => () => disposeModel(shadow), [shadow])
  const walk = useRef({
    ready: false,
    stride: 0,
    yaw: 0,
    speed: 0,
    left: NaN,
    top: NaN,
  })
  const lastSnapshot = useRef<Positions | null>(null)
  const tagElement = useRef<HTMLElement | null>(null)
  const projected = useMemo(() => new T.Vector3(), [])

  useFrame(({ clock, camera, size }, dt) => {
    const t = clock.elapsedTime + index
    elf.scale.y = 1 + 0.017 * Math.sin(t * 3)
    if (!positions || !player) {
      elf.rotation.y = yaw + 0.12 * Math.sin(t * 1.6)
      return
    }
    const group = root.current!
    const current = group.position
    const target = positions.current[player.name]
    if (!target) return
    const state = walk.current
    if (!state.ready) {
      current.set(target.x, 0, target.z)
      group.visible = true
      state.ready = true
    }
    // Ease toward the latest snapshot, never predict past a wall or lost input.
    const dx = target.x - current.x,
      dz = target.z - current.z
    const distance = Math.hypot(dx, dz)
    const blend = distance < 0.003 ? 1 : 1 - Math.exp(-19 * dt)
    current.x += dx * blend
    current.z += dz * blend
    const travel = distance * blend
    if (distance > 0.05) state.yaw = Math.atan2(dx, dz)
    const turn = state.yaw - elf.rotation.y
    elf.rotation.y +=
      Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-17 * dt))
    const wasWalking = state.speed > 0
    state.speed = T.MathUtils.damp(
      state.speed,
      Math.min(1, travel / Math.max(0.001, dt * 4)),
      14,
      dt,
    )
    if (state.speed < 0.005) state.speed = 0
    state.stride += travel * 3.6
    if (wasWalking || state.speed) elf.walk(state.stride, state.speed)
    elf.position.y = Math.abs(Math.sin(state.stride)) * state.speed * 0.085
    elf.rotation.z = Math.sin(state.stride) * state.speed * 0.055

    const parcel = cargo.current
    if (parcel) {
      const pickup = rescueScene?.current?.carriers[player.name]
      const animation = pickupAnimation.current
      parcel.visible = !!pickup
      if (pickup) {
        animation.seconds = animation.active
          ? Math.min(1, animation.seconds + dt / 0.24)
          : 0
        const blend = 1 - (1 - animation.seconds) ** 2
        parcel.position.set(
          T.MathUtils.lerp((pickup.x - current.x) / 0.63, 1.03, blend),
          T.MathUtils.lerp(0.78, 1.24, blend),
          T.MathUtils.lerp((pickup.z - current.z) / 0.63, 0.48, blend),
        )
        parcel.rotation.y = item?.style === 'cookie' ? 0 : elf.rotation.y
      }
      animation.active = !!pickup
    }

    const tag = (tagElement.current ??= document.getElementById(
      'tag-' + player.name,
    ))
    if (!tag) return
    projected.set(current.x, 2.55, current.z).project(camera)
    const left = Math.round(((projected.x + 1) * size.width) / 2)
    const top = Math.round(((1 - projected.y) * size.height) / 2)
    if (left !== state.left || top !== state.top) {
      tag.style.transform = `translate3d(${left}px,${top}px,0) translate(-50%,-100%)`
      state.left = left
      state.top = top
    }
    if (lastSnapshot.current === positions.current) return
    lastSnapshot.current = positions.current
    // Make room for a neighbor's label or a helper just behind this one.
    const crowded = Object.values(positions.current).some((other) => {
      if (other === target) return false
      const dx = Math.abs(other.x - target.x)
      const behind = target.z - other.z
      return (
        (dx < 2.6 && Math.abs(behind) < 1.6) ||
        (dx < 1.8 && behind > 0 && behind < 4.5)
      )
    })
    // When a loose parcel projects just behind a lone helper's hat,
    // dock the smaller badge alongside the hat, away from the parcel.
    const behindHat =
      !crowded &&
      rescueScene?.current?.gifts.find((gift) => {
        const gap = target.z - gift.z
        return gap > 1.15 && gap < 4 && Math.abs(target.x - gift.x) < 1.35
      })
    tag.classList.toggle('compact', crowded || !!behindHat)
    const side = behindHat && (behindHat.x > target.x ? 'left' : 'right')
    if (side && tag.dataset.dock !== side) tag.dataset.dock = side
    if (!side && tag.dataset.dock) delete tag.dataset.dock
  })
  return (
    <group
      ref={root}
      position={positions ? undefined : [x, 0, z]}
      scale={positions ? 0.63 : scale}
      visible={!positions}
    >
      <primitive object={shadow} />
      <primitive object={elf} />
      {parcelModel && (
        <group ref={cargo} visible={false}>
          <primitive object={parcelModel} />
        </group>
      )}
    </group>
  )
}
