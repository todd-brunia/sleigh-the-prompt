import type { Details } from '../../game/content/schema'
import { InstancedMesh, Matrix4 } from 'three'
import {
  cottages,
  parcels,
  pines,
  sleigh,
  square,
  tree,
} from '../../game/content/square'
import { seededRandom, shapes } from './shapes'

const snow = '#effaff',
  red = '#ed2544',
  gold = '#ffbb36',
  wood = '#593245'
const colors = [red, gold, '#05b9aa', '#b747bf']
const sides = [-1, 1]

export function village(playing = false, rescuing = false) {
  const { add, group, finish } = shapes()
  const random = seededRandom(1225)
  const bulb = (
    x: number,
    y: number,
    z: number,
    size: number,
    color = '#fff49e',
  ) => {
    add('ball', color, x, y, z, size, size, size, 0, true)
    add('halo', color, x, y, z + 0.06, size * 6)
  }
  function shadow(x: number, z: number, width: number, depth: number) {
    add('shadow', '#182457', x, 0.002, z, width, depth, 1)
  }
  function gift(x: number, z: number, s: number, index: number, y = 0) {
    if (y === 0) shadow(x, z, s * 2.6, s * 2.6)
    group(x, y, z, random() - 0.5, s, () => {
      add('box', colors[index % 4], 0, 0.5, 0, 1)
      const ribbon = index % 2 ? red : gold
      add('box', ribbon, 0, 0.5, 0, 0.17, 1.02, 1.02)
      add('box', ribbon, 0, 0.5, 0, 1.02, 1.02, 0.17)
      for (const side of sides)
        add('ball', ribbon, 0.16 * side, 1.09, 0, 0.45, 0.2, 0.24, side * 0.55)
    })
  }
  function pine(x: number, z: number, h: number, festive = false) {
    shadow(x, z, h, h)
    group(x, 0, z, 0, h, () => {
      add('pole', wood, 0, 0.13, 0, 0.08, 0.26, 0.08)
      for (let i = 0; i < 4; i++) {
        const width = 0.67 - i * 0.115,
          y = 0.33 + i * 0.16
        add(
          'cone',
          festive ? '#08705c' : '#134964',
          0,
          y,
          0,
          width,
          0.39,
          width,
        )
        const cap = festive ? 0.78 : 0.86
        add('cone', snow, 0, y + 0.03, 0, width * cap, 0.39 * cap, width * cap)
        if (!festive) continue
        // Scalloped gold garland follows the taper of each tier.
        const count = 120 - i * 22
        for (let k = 0; k < count; k++) {
          const angle = (k * 2 * Math.PI) / count
          const rise = 0.081 + 0.025 * Math.cos(6 * angle)
          const radius = width * (0.51 - rise / 0.78)
          add(
            'ball',
            '#ffd057',
            Math.cos(angle) * radius,
            y - 0.195 + rise,
            Math.sin(angle) * radius,
            0.019,
            0.009,
            0.019,
            0,
            true,
          )
        }
        for (let j = 0; j < 24 - i * 4; j++) {
          const angle = (j * 2 * Math.PI) / (24 - i * 4)
          const radius = width * 0.495
          const bx = Math.cos(angle) * radius,
            bz = Math.sin(angle) * radius
          const by = y - 0.18 + 0.014 * Math.cos(angle * 6)
          bulb(bx, by, bz, 0.014)
          if (j % 2 === 0)
            add('ball', colors[(j / 2 + i) % 4], bx, by - 0.033, bz, 0.044)
        }
      }
      if (festive) {
        for (let i = 0; i < 5; i++) {
          const a = (2 * Math.PI * i) / 5
          add(
            'cone',
            '#ffdf57',
            Math.sin(a) * 0.033,
            1.02 + Math.cos(a) * 0.033,
            0,
            0.055,
            0.081,
            0.05,
            -a,
            true,
          )
        }
        bulb(0, 1.02, 0.02, 0.052)
      }
    })
  }

  function cottage(
    x: number,
    z: number,
    yaw: number,
    scale: number,
    paint: string,
  ) {
    shadow(x, z, 11 * scale, 10 * scale)
    group(x, 0, z, yaw, scale, () => {
      add('box', paint, 0, 1.57, 0, 5, 3.14, 4)
      add('box', paint, 0, 3, 0, 3.48, 3.48, 3.96, Math.PI / 4)
      add('box', wood, 0, 0.26, 0, 5.12, 0.48, 4.12)
      add('box', '#924354', 1.65, 4.42, -0.6, 0.8, 2.7, 0.8)
      add('box', snow, 1.65, 5.8, -0.6, 1, 0.3, 1)
      add('box', wood, 0, 1.1, 2.09, 1.16, 2.2, 0.18)
      add('box', '#ffae42', 0, 1.59, 2.2, 0.6, 0.56, 0.02, 0, true)
      for (const s of sides) {
        add('box', wood, s * 1.48, 4.06, 0, 4.4, 0.38, 5, (-s * Math.PI) / 4)
        add(
          'box',
          snow,
          s * 1.47,
          4.38,
          0,
          4.58,
          0.45,
          5.13,
          (-s * Math.PI) / 4,
        )
        add('box', wood, s * 2.42, 1.5, 2, 0.21, 3, 0.18)
        for (let i = 1; i < 9; i++)
          bulb(s * i * 0.35, 5.37 - i * 0.35, 2.54, 0.115)
      }
      function windowPane() {
        add('box', wood, 0, 0, 0, 1.26, 1.44, 0.17)
        add('box', '#ffbb50', 0, 0, 0.1, 1.04, 1.22, 0.04, 0, true)
        add('box', wood, 0, 0, 0.15, 0.085, 1.25, 0.06)
        add('box', wood, 0, 0, 0.15, 1.08, 0.08, 0.06)
        add('box', snow, 0, -0.72, 0.09, 1.45, 0.17, 0.4)
        add('halo', '#ff922e', 0, 0, 0.24, 3.6)
      }
      group(0, 3.69, 2, 0, 0.81, windowPane)
      for (const s of sides) {
        group(s * 1.51, 1.62, 2, 0, 1, windowPane)
        for (const k of sides)
          group(s * 2.5, 1.62, k, (s * Math.PI) / 2, 1, windowPane)
      }
    })
  }

  add('box', '#c1dcff', 0, -0.28, 0, 160, 0.55, 160)
  for (let i = 0; i < 30; i++) {
    const x = random() * 120 - 60,
      z = -36 - random() * 23,
      h = 8 + random() * 5
    add('cone', '#6275aa', x, h / 2, z, 25, h, 23)
    add('cone', snow, x, h * 0.79, z, 11, h * 0.44, 10)
  }
  for (let i = 0; i < 95; i++)
    pine(random() * 66 - 33, -17 - random() * 15, 3 + random() * 5)
  for (const s of sides) {
    cottage(s * 6, -13, -s * 0.21, 0.94, s < 0 ? '#ca5257' : '#227d90')
    cottage(s * 15, -10, -s * 0.5, 1.14, '#925268')
    if (playing) {
      const house = cottages[s < 0 ? 0 : 1]
      cottage(
        house.x,
        house.z,
        0,
        house.width / 5,
        s < 0 ? '#b83c42' : '#127c83',
      )
      pine(s * 14.6, -3, 8)
      pine(s * 15.5, 5, 6)
      pine(s * 14, 8, 4.5)
      // Low perimeter rails and glowing posts mark the walkable square.
      for (let i = 0; i < 6; i++) {
        const z = square.back + ((square.front - square.back) * i) / 5
        add('pole', wood, s * square.right, 0.58, z, 0.18, 1.16, 0.18)
        bulb(s * square.right, 1.2, z, 0.22)
      }
      add(
        'box',
        wood,
        s * square.right,
        0.56,
        (square.back + square.front) / 2,
        0.14,
        0.16,
        square.front - square.back,
      )
      for (let i = 0; i < 60; i++) {
        const x = s * (13 + random() * 6)
        add('ball', snow, x, 0, random() * 21 - 10, 1.9, random() * 1.4, 2)
      }
      continue
    }
    cottage(s * 9, -2, -s * 0.47, 1.13, s < 0 ? '#b83c42' : '#127c83')
    pine(s * 12.9, -4, 9)
    pine(s * 5.1, -5, 5)
    pine(s * 10, 4, 6)
    pine(s * 8.7, 7, 4.4)
    for (let i = 0; i < 45; i++) {
      const x = 6.5 + random() * 8
      add(
        'ball',
        snow,
        s * x,
        0,
        random() * 10 - 6,
        1 + random() * 2,
        random() * 1.1,
        2,
      )
    }
    // Brass lanterns and wooden rails frame the square.
    for (let i = 0; i < 5; i++) {
      const x = s * (5.35 + i * 1.35)
      shadow(x, 3, 1.3, 1)
      add('pole', wood, x, 0.6, 3, 0.21, 1.2, 0.21)
      add('ball', snow, x, 1.21, 3, 0.33, 0.21, 0.33)
      if (i > 0) continue
      add('pole', wood, x, 1.55, 3, 0.15, 3.1, 0.15)
      add('box', '#ffcc62', x, 3.13, 3, 0.46, 0.74, 0.46, 0, true)
      add('cone', wood, x, 3.73, 3, 0.98, 0.55, 0.98)
      add('cone', snow, x, 3.85, 3, 0.85, 0.5, 0.85)
      bulb(x, 3.16, 3.27, 0.31)
    }
    for (const y of [0.39, 0.88])
      add('box', wood, s * 8.6, y, 3, 5.5, 0.14, 0.17)
  }
  if (playing) {
    for (const p of pines) pine(p.x, p.z, p.radius * 3)
    for (const edge of [square.front, square.back]) {
      add('box', wood, 0, 0.3, edge, 24, 0.12, 0.14)
      for (let x = square.left; x <= square.right; x += 3) {
        add('pole', wood, x, 0.32, edge, 0.18, 0.64, 0.18)
        add('ball', snow, x, 0.64, edge, 0.34, 0.16, 0.34)
        bulb(x, 0.32, edge + 0.1, 0.14)
      }
    }
  }
  pine(tree.x, playing ? tree.z : -2, 9, true)
  if (!rescuing)
    for (let i = 0; i < 13; i++)
      gift(
        i * 0.56 - 3.36,
        (playing ? parcels.z - 0.45 : 1.1) + random() * 0.9,
        0.45 + random() * 0.58,
        i,
      )
  const cart = playing ? sleigh : { x: 3.15, z: 5 }
  shadow(cart.x, cart.z, 7, 5)
  // Sleigh with curled runners and a load of parcels.
  group(cart.x, 0, cart.z, playing ? 0 : -0.48, 1, () => {
    for (const s of sides) {
      add('box', gold, 0, 0.16, s * 0.74, 3.8, 0.14, 0.15)
      add('box', gold, 1.98, 0.44, s * 0.74, 0.8, 0.14, 0.15, 0.91)
      for (const k of sides)
        add('box', gold, k, 0.42, s * 0.74, 0.13, 0.6, 0.14)
      add('box', red, 0, 1, s * 0.82, 3, 0.79, 0.16)
      add('box', gold, 0, 1.42, s * 0.82, 3.12, 0.13, 0.19)
    }
    add('box', red, 0, 0.73, 0, 3, 0.3, 1.65)
    add('box', red, -1.47, 1.43, 0, 0.22, 1.7, 1.84, 0.22)
    add('box', gold, -1.68, 2.28, 0, 0.26, 0.14, 1.97)
    for (let i = 0; i < 3; i++)
      gift(i * 0.82 - 0.96, 0, 1.29 - i * 0.19, i + 1, 0.87)
  })
  return finish()
}

export function helper(
  accent = red,
  style: 'elf' | 'rabbit' = 'elf',
  details?: Details,
) {
  const { add, finish, decorate } = shapes()
  decorate(details)
  const limbs = sides.map((side) => ({
    side,
    boot: add('ball', wood, side * 0.29, 0.2, 0.19, 0.51, 0.42, 0.75),
    sleeve: add(
      'ball',
      '#087768',
      side * 0.61,
      0.98,
      0,
      0.37,
      0.88,
      0.42,
      side * 0.5,
    ),
    mitten: add('ball', accent, side * 0.8, 0.66, 0.1, 0.38),
  }))
  add('cone', '#099672', 0, 1.14, 0, 1.46, 1.48, 1.2)
  add('pole', accent, 0, 1.34, 0, 1.15, 0.28, 1.08)
  add('box', accent, 0.29, 1.09, 0.51, 0.27, 0.73, 0.14, 0.22)
  if (style === 'rabbit') {
    add('ball', snow, 0, 1.98, 0, 1.64, 1.42, 1.48)
    for (const s of sides) {
      add('ball', snow, s * 0.42, 2.95, 0, 0.51, 1.5, 0.46, -s * 0.24)
      add('ball', '#ff879f', s * 0.42, 2.97, 0.16, 0.27, 1.05, 0.22, -s * 0.24)
      add('ball', '#231733', s * 0.29, 2.04, 0.66, 0.17, 0.26, 0.13)
      add('ball', '#ff94a2', s * 0.45, 1.89, 0.57, 0.22, 0.14, 0.16)
      add('ball', '#fff7ed', s * 0.14, 1.83, 0.69, 0.37, 0.32, 0.24)
    }
    add('ball', '#9f2949', 0, 1.96, 0.81, 0.22, 0.15, 0.15)
    add('ball', accent, 0, 2.56, 0.13, 1.38, 0.33, 1.16, 0.08)
    add('ball', snow, 0, 0.77, -0.59, 0.48)
  } else {
    add('ball', '#ffc095', 0, 1.91, 0, 1.47, 1.34, 1.3)
    for (const s of sides) {
      add('ball', '#281637', s * 0.25, 1.91, 0.59, 0.135, 0.21, 0.1)
      add('ball', '#ff7970', s * 0.41, 1.76, 0.495, 0.2, 0.12, 0.1)
      add('cone', '#ffc095', s * 0.7, 1.89, 0, 0.42, 0.62, 0.35, -s * 0.93)
    }
    add('ball', '#a3413c', 0, 1.69, 0.59, 0.18, 0.09, 0.07)
    add('cone', accent, 0, 2.8, 0, 1.63, 1.18, 1.58, 0.24)
    add('pole', snow, 0.07, 2.31, 0, 1.63, 0.29, 1.58, 0.12)
    add('ball', snow, -0.18, 3.4, 0, 0.44)
  }
  // Keep the walk cycle inside the existing ball batch.
  const model = finish()
  const batch = model.getObjectByName('ball') as InstancedMesh
  const matrix = new Matrix4()
  function walk(phase: number, amount: number) {
    for (const { side, boot, sleeve, mitten } of limbs) {
      const swing = side * Math.sin(phase) * amount
      const lift = Math.max(0, side * Math.cos(phase)) * amount
      batch.getMatrixAt(boot, matrix)
      matrix.setPosition(side * 0.29, 0.2 + 0.18 * lift, 0.19 + 0.32 * swing)
      batch.setMatrixAt(boot, matrix)
      batch.getMatrixAt(sleeve, matrix)
      matrix.setPosition(side * 0.61, 0.98, -0.14 * swing)
      batch.setMatrixAt(sleeve, matrix)
      batch.getMatrixAt(mitten, matrix)
      matrix.setPosition(
        side * 0.8,
        0.66 + 0.1 * swing * swing,
        0.1 - 0.32 * swing,
      )
      batch.setMatrixAt(mitten, matrix)
    }
    batch.instanceMatrix.needsUpdate = true
  }
  return Object.assign(model, { walk })
}
