import type { Helper } from '../game/content/helpers'

const paths = {
  cookie:
    'M12 1A11 11 0 1 0 23 12Q17 13 17 8Q12 7 12 1ZM6 8h3v3H6ZM11 14h3v3h-3ZM5 15h2v2H5Z',
  heart: 'M12 21 3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z',
  star: 'M12 1 15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z',
  tree: 'M12 1 5 10H8L3 16H6L2 20H10V23H14V20H22L18 16H21L16 10H19Z',
  snowflake:
    'M11 1H13V5L16 3V6L13 8V10.3L20 6L21 8L15 12L21 16L20 18L13 13.7V16L16 18V21L13 19V23H11V19L8 21V18L11 16V13.7L4 18L3 16L9 12L3 8L4 6L11 10.3V8L8 6V3L11 5Z',
  moon: 'M14 2A10 10 0 1 0 22 16A9 9 0 0 1 14 2Z',
  bell: 'M10 4A2 2 0 0 1 14 4Q19 5 19 12L22 18H2L5 12Q5 5 10 4M9 20H15A3 3 0 0 1 9 20',
  gift: 'M11 8C-1 8 5 -4 12 6C19 -4 25 8 13 8H22V12H13V8H11V12H2V8ZM4 13H11V22H4ZM13 13H20V22H13Z',
  diamond: 'M12 1 22 12 12 23 2 12ZM12 7 8 12 12 17 16 12Z',
  mug: 'M2 5H17V7H19A5 5 0 0 1 19 17H17Q17 21 13 21H6Q2 21 2 17ZM17 10V14H19A2 2 0 0 0 19 10Z',
  leaf: 'M3 18Q-1 5 21 2Q22 23 7 20L16 8Z',
  note: 'M9 5 21 2V16A4 3.5 0 1 1 18 12.6V7L11 9V19A4 3.5 0 1 1 8 15.6V5Z',
  flame: 'M10 1Q17 5 16 11L20 8Q26 21 12 23Q-2 21 5 8L8 12Q12 7 10 1Z',
  crown: 'M1 5 7 10 12 2 17 10 23 5 20 17H4ZM4 19H20V22H4Z',
  mitten:
    'M6 18 1 11Q0 6 5 8L7 10V6C7 -1 21 -1 21 7V12Q21 16 18 18ZM6 20H18V23H6Z',
}

export function Badge({ helper }: { helper: Helper }) {
  return (
    <svg
      viewBox="-7 -7 38 38"
      width="1em"
      height="1em"
      role="img"
      aria-label={helper.symbol}
    >
      <circle cx="12" cy="12" r="19" fill={helper.color} />
      <path d={paths[helper.symbol]} fill="#131f46" fillRule="evenodd" />
    </svg>
  )
}

export function Icon({ name }: { name: 'snowflake' | 'gift' | 'cookie' }) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <path d={paths[name]} fill="currentColor" fillRule="evenodd" />
    </svg>
  )
}
