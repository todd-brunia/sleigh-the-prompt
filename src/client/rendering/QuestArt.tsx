import type { QuestView } from '../../shared/quest'
import { StructureIcon } from '../StructureIcon'
import { Icon } from '../Badge'

export function Inspector({ portrait }: { portrait?: QuestView['portrait'] }) {
  if (portrait)
    return (
      <svg
        className="ditto"
        viewBox="0 0 100 100"
        role="img"
        aria-label={portrait.label}
      >
        <circle
          cx="50"
          cy="50"
          r="47"
          fill="#185363"
          stroke="#ffe4a1"
          strokeWidth="3"
        />
        {portrait.layers.map(([fill, d], i) => (
          <path key={i} fill={fill} d={d} />
        ))}
      </svg>
    )
  return (
    <svg
      className="ditto"
      viewBox="0 0 160 160"
      role="img"
      aria-label="Inspector Ditto"
    >
      <circle
        cx="80"
        cy="80"
        r="75"
        fill="#185363"
        stroke="#ffe4a1"
        strokeWidth="5"
      />
      <path d="M30 133Q80 82 130 133Q80 175 30 133" fill="#971b42" />
      <path d="M46 115L80 148 115 115" fill="#fff5dd" />
      <path d="M58 123L79 131 102 123V143L80 136 58 143Z" fill="#0f2348" />
      <path
        d="M38 70Q15 57 24 91L37 98Q80 161 125 96Q148 65 123 70V46H38"
        fill="#ffbb8c"
      />
      <path d="M32 93L36 52H126L125 96 108 66H50" fill="#fff5dd" />
      <path
        d="M36 54L13 29Q71 -4 146 24L126 53Z"
        fill="#b61b41"
        stroke="#ffc34c"
        strokeWidth="4"
      />
      <path d="M35 49Q78 36 128 45Q113 68 34 57" fill="#101f40" />
      <path d="M65 19H94V37H65Z" fill="#ffde8d" />
      <path
        d="M65 19L80 30 94 19"
        fill="none"
        stroke="#9a2240"
        strokeWidth="3"
      />
      {[58, 102].map((x) => (
        <g key={x}>
          <circle
            cx={x}
            cy="80"
            r="17"
            stroke="#422245"
            strokeWidth="5"
            fill="#fff3df"
          />
          <ellipse cx={x + 2} cy="81" rx="5" ry="7" fill="#14234a" />
        </g>
      ))}
      <path d="M74 79H85" stroke="#422245" strokeWidth="5" />
      <path d="M66 106Q81 137 94 106" fill="#76203e" />
      <path
        d="M80 94C57 80 59 110 37 96Q44 126 80 106Q117 126 125 95C102 111 103 80 80 94"
        fill="#fff9e7"
      />
      <ellipse cx="80" cy="92" rx="14" ry="10" fill="#e8665b" />
    </svg>
  )
}

function Sleigh() {
  return (
    <g stroke="#492445" strokeWidth="3" strokeLinejoin="round">
      <path d="M-41 2L-40 -29H-7V4" fill="#199b88" />
      <path d="M-23 -28V0M-40 -18H-7" stroke="#ffdb79" strokeWidth="6" />
      <path d="M-8 0V-17H19V1" fill="#ffe27c" />
      <path d="M6 -16V2" stroke="#b4143d" strokeWidth="6" />
      <path
        d="M-52 -9L-28 14H26L52 -10Q25 -16 21 -3H-24Q-38 -20 -52 -9Z"
        fill="#e12348"
      />
      <path
        d="M-20 14V23M23 14V23M-42 24H32Q53 23 48 12Q46 7 39 12"
        fill="none"
        stroke="#ffd567"
        strokeLinecap="round"
        strokeWidth="6"
      />
    </g>
  )
}

const shortMarkers = [
  [203, 540],
  [632, 380],
  [1240, 564],
  [1680, 360],
]
const shortPaths = [
  'M203 540C460 615 290 265 632 380',
  'M632 380C866 443 856 720 1240 564',
  'M1240 564C1433 477 1344 243 1680 360',
]
export function LanternTrail({ q }: { q: QuestView }) {
  const markers =
    q.stops.length === 4
      ? shortMarkers
      : q.stops.map((_, i) => [185 + i * 194, i % 2 ? 334 : 555])
  const paths =
    q.stops.length === 4
      ? shortPaths
      : markers.slice(1).map(([x, y], i) => {
          const [a, b] = markers[i]
          return (
            'M' +
            a +
            ' ' +
            b +
            ' C' +
            (a + 135) +
            ' ' +
            b +
            ' ' +
            (x - 135) +
            ' ' +
            y +
            ' ' +
            x +
            ' ' +
            y
          )
        })
  const complete = q.phase === 'complete'
  const [x, y] = markers[q.index]
  const onMarker = q.stops.length > 4 && q.index % 2 === 0 && !complete
  return (
    <svg
      className="lantern-trail"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="none"
      role="img"
      aria-label={q.stops
        .map((s, i) => s.name + (i === q.index ? ' (here)' : ''))
        .join(' → ')}
    >
      {paths.map((path, i) => (
        <g key={path} fill="none" strokeLinecap="round">
          <path d={path} stroke="#142456" strokeWidth="29" opacity=".9" />
          <path
            d={path}
            stroke={i < q.index ? '#ef9633' : '#6577a6'}
            strokeWidth="13"
          />
          <path
            d={path}
            stroke={i < q.index ? '#fff4ac' : '#ecfaff'}
            strokeWidth="11"
            strokeDasharray="1 30"
            className={i < q.index ? 'trail-light' : ''}
          />
        </g>
      ))}
      {q.stops.map(({ id, name }, i) => {
        const [a, b] = markers[i]
        const here = i === q.index && !complete
        const lit = i <= q.index
        return (
          <g key={id} transform={'translate(' + a + ' ' + b + ')'}>
            {here && (
              <circle
                r="78"
                fill="#ffbc4444"
                stroke="#ffea93"
                strokeDasharray="3 13"
                strokeWidth="7"
                strokeLinecap="round"
                className="trail-light"
              />
            )}
            <circle
              r="61"
              fill={here ? '#a4173b' : lit ? '#126356' : '#142653'}
              stroke={lit ? '#ffd677' : '#d3e6ff'}
              strokeWidth="7"
            />
            <g
              opacity={here && onMarker ? 0 : 1}
              transform="translate(-35 -35)"
              fontSize="70"
              color="#ffe493"
            >
              {id === 'home' ? (
                <Icon name="snowflake" />
              ) : id === 'square' ? (
                <StructureIcon kind="lantern" />
              ) : id === 'sleigh' ? (
                <Icon name="gift" />
              ) : id === 'room' ? (
                <text x="35" y="58" textAnchor="middle" fill="#ffe493">
                  ?
                </text>
              ) : id === 'workshop' ? (
                <path
                  d="M35 3L65 35 35 67 5 35Z M35 3V67 M5 35H65"
                  stroke="#ffe493"
                  fill="none"
                  strokeWidth="6"
                />
              ) : id === 'cookies' ? (
                <g fill="#ffcf77">
                  <circle cx="35" cy="35" r="32" />
                  {[
                    [20, 26],
                    [43, 16],
                    [28, 50],
                    [51, 40],
                  ].map(([x, y]) => (
                    <circle key={x} cx={x} cy={y} r="6" fill="#57223a" />
                  ))}
                </g>
              ) : id === 'finale' ? (
                <text x="35" y="59" fill="#ffe493" textAnchor="middle">
                  ★
                </text>
              ) : id === 'snowfield' ? (
                <g fill="#ffe493">
                  <circle cx="18" cy="17" r="13" />
                  <path d="M10 60L52 8Q68 0 65 19L17 65Z" />
                </g>
              ) : (
                <path
                  d="M4 14H66V56H4ZM4 14L35 39 66 14"
                  stroke="#ffdf83"
                  strokeWidth="6"
                  fill="none"
                />
              )}
            </g>
            <rect
              x="-174"
              y="69"
              width="348"
              height="63"
              rx="32"
              fill={here ? '#ffe09b' : '#101d46'}
              stroke={lit ? '#ffd677' : '#b4c9ea'}
              strokeWidth="3"
            />
            <text
              y="112"
              fontSize="32"
              textAnchor="middle"
              fill={here ? '#101d46' : 'ivory'}
            >
              {i < q.index || complete ? '✓ ' : i + 1 + ' · '}
              {name}
            </text>
          </g>
        )
      })}
      <g
        className="trail-sleigh"
        style={{
          transform:
            'translate(' + x + 'px,' + (onMarker ? y : y - 116) + 'px)',
        }}
      >
        <g className={complete ? 'takeoff' : ''}>
          <g transform={onMarker ? 'scale(0.93)' : 'scale(1.45)'}>
            <Sleigh />
          </g>
        </g>
      </g>
    </svg>
  )
}
