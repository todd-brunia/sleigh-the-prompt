import type { Scenario } from '../../game/content/schema'
import { Structures } from './Structures'
import type { Placement } from '../../game/content/building'
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  type RefObject,
} from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { village } from './village'
import type { Helper } from '../../game/content/helpers'
import { Rescue } from './Rescue'
import type { Positions, RescueScene } from '../../shared/lobby'
import { lobbyCamera, sceneryZ } from './lineup'
import { seededRandom } from './shapes'
import { Elf, disposeModel } from './Elf'

// Score and cooldown updates leave the moving scene on the snapshot refs.
export const Scene = memo(
  function Scene({
    scenario,
    players,
    playing,
    placed,
    previews,
    rescueScene,
    positions,
  }: {
    scenario: Scenario
    players: Helper[]
    playing: boolean
    placed?: Placement[]
    previews?: Placement[]
    rescueScene?: RefObject<RescueScene | undefined>
    positions: RefObject<Positions>
  }) {
    const camera = useThree((state) => state.camera)
    const aspect = useThree((state) => state.size.width / state.size.height)
    useLayoutEffect(() => {
      if (!(camera instanceof T.PerspectiveCamera)) return
      if (playing) {
        camera.position.set(0, 17, 23)
        camera.rotation.set(-0.59, 0, 0)
        camera.fov =
          (2 *
            Math.atan(
              Math.tan((21 * Math.PI) / 180) * Math.max(1, 1.76 / aspect),
            ) *
            180) /
          Math.PI
      } else {
        camera.position.set(...lobbyCamera.position)
        camera.rotation.set(...lobbyCamera.rotation)
        camera.fov = lobbyCamera.fov
      }
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }, [playing, camera, aspect])
    const rescueSquare = !!placed
    const world = useMemo(
      () => village(playing, rescueSquare),
      [playing, rescueSquare],
    )
    useEffect(() => () => disposeModel(world), [world])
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
          (flakes.getY(i) + 18 - Math.min(dt, 0.1) * (0.6 + (i % 7) * 0.14)) %
            18,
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
        <group position-z={playing ? 0 : sceneryZ(players.length)}>
          <primitive object={world} />
          {[-1, 1].map((s) => (
            <pointLight
              key={s}
              position={[s * 5.35, 2.9, playing ? -1.5 : 3.5]}
              color="#ff9a36"
              intensity={43}
              distance={7}
            />
          ))}
          <pointLight
            position={[0, 3, playing ? -2 : 2]}
            color="#ffc55a"
            intensity={26}
            distance={7}
          />
        </group>
        {players.length === 0 && <Elf count={1} index={0} />}
        {placed && (
          <Structures
            lanternRadius={scenario.structures.lantern.radius}
            placed={placed}
            previews={previews}
          />
        )}
        {!previews &&
          players.map((player, index) => (
            <Elf
              key={player.name + playing}
              positions={playing ? positions : undefined}
              rescueScene={rescueScene}
              player={player}
              item={scenario.collectible}
              index={index}
              count={players.length}
            />
          ))}
        {rescueScene && <Rescue scenario={scenario} scene={rescueScene} />}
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
  },
  (before, after) =>
    before.scenario === after.scenario &&
    before.playing === after.playing &&
    before.positions === after.positions &&
    before.rescueScene === after.rescueScene &&
    JSON.stringify(before.placed) === JSON.stringify(after.placed) &&
    JSON.stringify(before.previews) === JSON.stringify(after.previews) &&
    before.players.length === after.players.length &&
    before.players.every((player, index) => player === after.players[index]),
)
