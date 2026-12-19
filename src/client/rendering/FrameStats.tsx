import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'

export function FrameStats({
  output,
}: {
  output: RefObject<HTMLOutputElement | null>
}) {
  const sample = useRef({ seconds: 0, frames: 0 })
  useFrame(({ gl }, deltaSeconds) => {
    const period = sample.current
    period.seconds += deltaSeconds
    period.frames++
    if (period.seconds < 1 || !output.current) return

    const fps = period.frames / period.seconds
    // useFrame runs before rendering. Read the last completed frame.
    const { calls, triangles } = gl.info.render
    output.current.textContent = `${fps.toFixed(1)} FPS · ${(1000 / fps).toFixed(1)} ms · ${calls} draw calls · ${triangles} triangles`
    period.seconds = 0
    period.frames = 0
  })
  return null
}
