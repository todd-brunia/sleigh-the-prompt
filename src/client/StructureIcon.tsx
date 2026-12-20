import type { Structure } from '../game/content/building'

export function StructureIcon({ kind }: { kind: Structure }) {
  return (
    <svg viewBox="0 0 40 40" width="1em" height="1em" aria-hidden="true">
      {kind === 'barrier' ? (
        <>
          <path
            d="M9 33V13a5 5 0 1 0-7 0M31 33V13a5 5 0 1 1 7 0M9 20h22M9 29h22"
            fill="none"
            stroke="ivory"
            strokeWidth="5"
          />
          <path
            d="M9 33V13a5 5 0 1 0-7 0M31 33V13a5 5 0 1 1 7 0M9 20h22M9 29h22"
            fill="none"
            stroke="#ed2046"
            strokeWidth="5"
            strokeDasharray="4 4"
          />
        </>
      ) : (
        <>
          <circle
            cx="20"
            cy="9"
            r="6"
            stroke="#ffbe43"
            fill="none"
            strokeWidth="3"
          />
          <path
            d="M8 15h24l-3 18H11z"
            fill="#fff8cb"
            stroke="#ffa82b"
            strokeWidth="3"
          />
          <path d="M4 16L20 6l16 10zm3 20 4-5h18l4 5z" fill="#ffbe43" />
          <path d="m20 17 4 7-4 6-4-6z" fill="#ff8d24" />
        </>
      )}
    </svg>
  )
}
