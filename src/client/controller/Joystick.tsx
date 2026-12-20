import { useEffect, useRef } from 'react'
import type { ClientEvents } from '../../shared/lobby'
import type { Helper } from '../../game/content/helpers'
import { Badge } from '../Badge'

export function Joystick({
  helper,
  steer,
  floating = false,
}: {
  helper: Helper
  steer: ClientEvents['steer']
  floating?: boolean
}) {
  const pad = useRef<HTMLDivElement>(null)
  const dial = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const surface = pad.current!
    const ring = dial.current!
    const thumb = knob.current!
    let pointer: number | undefined
    let timer: number | undefined
    let originX = 0
    let originY = 0
    let direction = { x: 0, z: 0 }

    function update(event: PointerEvent) {
      if (event.pointerId !== pointer) return
      const radius = floating
        ? 42
        : (surface.clientWidth - thumb.offsetWidth) / 2
      const dx = event.clientX - originX
      const dz = event.clientY - originY
      const divisor = Math.max(radius, Math.hypot(dx, dz))
      direction = { x: dx / divisor, z: dz / divisor }
      thumb.style.transform = `translate(${direction.x * radius}px, ${direction.z * radius}px)`
    }
    function start(event: PointerEvent) {
      if (pointer !== undefined || event.button !== 0) return
      const rect = surface.getBoundingClientRect()
      originX = floating ? event.clientX : rect.left + rect.width / 2
      originY = floating ? event.clientY : rect.top + rect.height / 2
      if (floating) {
        ring.style.setProperty(
          '--touch-x',
          `${originX - rect.left - surface.clientLeft}px`,
        )
        ring.style.setProperty(
          '--touch-y',
          `${originY - rect.top - surface.clientTop}px`,
        )
        ring.dataset.active = 'true'
      }
      pointer = event.pointerId
      surface.setPointerCapture(pointer)
      update(event)
      steer(direction)
      timer = window.setInterval(() => steer(direction), 50)
    }
    function stop() {
      if (pointer === undefined) return
      pointer = undefined
      window.clearInterval(timer)
      thumb.style.transform = ''
      delete ring.dataset.active
      steer({ x: 0, z: 0 })
    }
    function release(event: PointerEvent) {
      if (event.pointerId === pointer) stop()
    }
    const events = new AbortController()
    const options = { signal: events.signal }
    surface.addEventListener('pointerdown', start, options)
    surface.addEventListener('pointermove', update, options)
    for (const event of [
      'pointerup',
      'pointercancel',
      'lostpointercapture',
    ] as const)
      surface.addEventListener(event, release, options)
    window.addEventListener('blur', stop, options)
    window.addEventListener('offline', stop, options)
    window.addEventListener('resize', stop, options)
    window.addEventListener('pagehide', stop, options)
    document.addEventListener('visibilitychange', stop, options)
    return () => {
      events.abort()
      stop()
    }
  }, [steer, floating])

  return (
    <div
      className={floating ? 'joystick floating' : 'joystick'}
      ref={pad}
      role="group"
      aria-label="Movement joystick"
      onContextMenu={(event) => event.preventDefault()}
    >
      {floating && <span aria-hidden="true">Drag anywhere here</span>}
      <div className="dial" ref={dial}>
        <svg className="directions" viewBox="0 0 100 100" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="30"
            fill="none"
            stroke="currentColor"
            strokeDasharray="1 3"
          />
          {[0, 90, 180, 270].map((angle) => (
            <path
              key={angle}
              transform={`rotate(${angle} 50 50)`}
              fill="currentColor"
              d="M45 12 50 6 55 12 50 10Z"
            />
          ))}
        </svg>
        <div ref={knob} className="knob">
          <Badge helper={helper} />
        </div>
      </div>
    </div>
  )
}
