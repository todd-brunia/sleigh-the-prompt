import type { Helper } from '../game/content/helpers'

const paths = {
  heart: 'M12 21 3 12C-2 5 7 0 12 7C17 0 26 5 21 12Z',
  star: 'M12 1 15 8 23 9 17 15 19 23 12 19 5 23 7 15 1 9 9 8Z',
  tree: 'M12 1 5 10H8L3 16H6L2 20H10V23H14V20H22L18 16H21L16 10H19Z',
  snowflake:
    'M11 1H13V5L16 3V6L13 8V10.3L20 6L21 8L15 12L21 16L20 18L13 13.7V16L16 18V21L13 19V23H11V19L8 21V18L11 16V13.7L4 18L3 16L9 12L3 8L4 6L11 10.3V8L8 6V3L11 5Z',
  moon: 'M14 2A10 10 0 1 0 22 16A9 9 0 0 1 14 2Z',
  bell: 'M10 4A2 2 0 0 1 14 4Q19 5 19 12L22 18H2L5 12Q5 5 10 4M9 20H15A3 3 0 0 1 9 20',
  gift: 'M11 8C-1 8 5 -4 12 6C19 -4 25 8 13 8H22V12H13V8H11V12H2V8ZM4 13H11V22H4ZM13 13H20V22H13Z',
  diamond: 'M12 1 22 12 12 23 2 12ZM12 7 8 12 12 17 16 12Z',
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
