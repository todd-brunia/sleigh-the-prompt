import { useRef } from 'react'
import { Icon } from '../Badge'

export function Snowburst({
  label,
  seconds,
  floating,
  fire,
}: {
  label: string
  seconds: number
  floating: boolean
  fire: () => void
}) {
  const touch = useRef<{ id: number; x: number; y: number } | undefined>(
    undefined,
  )
  return (
    <button
      className="burst"
      disabled={seconds > 0}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        if (!floating) fire()
        else if (!touch.current) {
          touch.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          }
          event.currentTarget.setPointerCapture(event.pointerId)
        }
      }}
      onPointerMove={(event) => {
        const start = touch.current
        if (
          start?.id === event.pointerId &&
          Math.hypot(start.x - event.clientX, start.y - event.clientY) > 26
        )
          touch.current = undefined
      }}
      onPointerUp={(event) => {
        if (touch.current?.id !== event.pointerId) return
        touch.current = undefined
        fire()
      }}
      onLostPointerCapture={(event) => {
        if (touch.current?.id === event.pointerId) touch.current = undefined
      }}
      onClick={(event) => {
        if (event.detail === 0) fire()
      }}
    >
      <Icon name="snowflake" />
      {label}
      <small>{seconds ? seconds + 's' : 'Ready'}</small>
    </button>
  )
}
