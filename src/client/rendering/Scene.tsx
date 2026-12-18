import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as T from 'three'
import { village, helper } from './village'
import { seededRandom } from './shapes'

export function Scene() {
  const world = useMemo(village, [])
  const elf = useMemo(helper, [])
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
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    elf.rotation.y = 0.25 + 0.12 * Math.sin(t * 1.6)
    elf.scale.y = 1 + 0.017 * Math.sin(t * 3)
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
      <primitive object={world} />
      <primitive object={elf} position={[-2.1, 0, 6]} />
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
