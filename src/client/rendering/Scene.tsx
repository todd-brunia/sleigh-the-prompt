import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { village, helper } from './village'
import type { Helper } from '../../game/content/helpers'
import { lineup, lobbyCamera, sceneryZ } from './lineup'
import { seededRandom, shapes } from './shapes'

function Elf({
  player,
  index,
  count,
}: {
  player?: Helper
  index: number
  count: number
}) {
  const { x, z, scale } = lineup(count, index)
  const yaw = count > 8 ? -Math.atan2(x, lobbyCamera.position[2] - z) : 0.25
  const elf = useMemo(() => helper(player?.color), [player])
  const shadow = useMemo(() => {
    const { add, finish } = shapes()
    add('shadow', '#182457', 0, 0.002, 0, 3.7, 2.3, 1)
    return finish()
  }, [])
  useEffect(
    () => () => {
      // R3F leaves disposal of primitive objects to the owner.
      for (const part of [...elf.children, ...shadow.children]) {
        if (part instanceof T.InstancedMesh) {
          part.dispose()
          part.geometry.dispose()
          part.material.map?.dispose()
          part.material.dispose()
        }
      }
    },
    [elf, shadow],
  )
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + index
    elf.rotation.y = yaw + 0.12 * Math.sin(t * 1.6)
    elf.scale.y = 1 + 0.017 * Math.sin(t * 3)
  })
  return (
    <group position={[x, 0, z]} scale={scale}>
      <primitive object={shadow} />
      <primitive object={elf} />
    </group>
  )
}

export function Scene({ players }: { players: Helper[] }) {
  const world = useMemo(village, [])
  const flakes = useMemo(() => {
    const random = seededRandom(42)
    return new T.BufferAttribute(
      Float32Array.from({ length: 5400 }, (_, i) =>
        i % 3 === 0
          ? random() * 48 - 24
          : i % 3 === 1
            ? random() * 18
            : random() * 33 - 19,
      ),
      3,
    )
  }, [])
  useFrame((_, dt) => {
    for (let i = 0; i < flakes.count; i++) {
      flakes.setY(
        i,
        (flakes.getY(i) + 18 - Math.min(dt, 0.1) * (0.6 + (i % 7) * 0.14)) % 18,
      )
    }
    flakes.needsUpdate = true
  })
  return (
    <>
      <fog attach="fog" args={['#7987ce', 22, 63]} />
      <hemisphereLight args={['#d6dfff', '#947ecd', 1.33]} />
      <directionalLight
        position={[-8, 12, 6]}
        color="#fff3ea"
        intensity={1.65}
      />
      {/* Make room in front of the sleigh for the helpers. */}
      <group position-z={sceneryZ(players.length)}>
        <primitive object={world} />
        {[-1, 1].map((s) => (
          <pointLight
            key={s}
            position={[s * 5.35, 2.9, 3.5]}
            color="#ff9a36"
            intensity={43}
            distance={7}
          />
        ))}
        <pointLight
          position={[0, 3, 2]}
          color="#ffc55a"
          intensity={26}
          distance={7}
        />
      </group>
      {players.length === 0 && <Elf count={1} index={0} />}
      {players.map((player, index) => (
        <Elf
          key={player.name}
          player={player}
          index={index}
          count={players.length}
        />
      ))}
      <points>
        <bufferGeometry>
          <primitive object={flakes} attach="attributes-position" />
        </bufferGeometry>
        <pointsMaterial
          size={0.108}
          transparent
          opacity={0.83}
          depthWrite={false}
        />
      </points>
    </>
  )
}
