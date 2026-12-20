import type { Details } from '../../game/content/schema'
import * as T from 'three'

export function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function haloTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [offset, alpha] of [
    [0, 1],
    [0.15, 0.48],
    [0.45, 0.14],
    [1, 0],
  ]) {
    gradient.addColorStop(offset, 'rgba(255,255,255,' + alpha + ')')
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}

// Bake local model transforms into one instanced draw per shape and material.
export function shapes() {
  const geometry = {
    box: new T.BoxGeometry(),
    ball: new T.DodecahedronGeometry(0.5),
    cone: new T.ConeGeometry(0.5, 1, 10),
    pole: new T.CylinderGeometry(0.5, 0.5, 1, 10),
    shadow: new T.PlaneGeometry().rotateX(-Math.PI / 2),
    halo: new T.PlaneGeometry(),
  }
  type Kind = keyof typeof geometry
  const batches = new Map<
    string,
    { kind: Kind; lit: boolean; matrices: T.Matrix4[]; colors: T.Color[] }
  >()
  let base = new T.Matrix4()
  const transform = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz: number,
    ry: number,
  ) =>
    new T.Matrix4()
      .makeRotationFromEuler(new T.Euler(0, ry, rz, 'YXZ'))
      .scale(new T.Vector3(w, h, d))
      .setPosition(x, y, z)
      .premultiply(base)
  function group(
    x: number,
    y: number,
    z: number,
    yaw: number,
    scale: number,
    draw: () => void,
  ) {
    const parent = base
    base = transform(x, y, z, scale, scale, scale, 0, yaw)
    draw()
    base = parent
  }
  function add(
    kind: Kind,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    rz = 0,
    lit = false,
  ) {
    const key = kind + lit
    if (!batches.has(key))
      batches.set(key, { kind, lit, matrices: [], colors: [] })
    const batch = batches.get(key)!
    batch.matrices.push(transform(x, y, z, w, h, d, rz, 0))
    batch.colors.push(new T.Color(color))
    return batch.matrices.length - 1
  }
  function finish() {
    const result = new T.Group()
    for (const { kind, lit, matrices, colors } of batches.values()) {
      const material =
        kind === 'shadow'
          ? new T.MeshBasicMaterial({
              map: haloTexture(),
              transparent: true,
              depthWrite: false,
              opacity: 0.83,
            })
          : kind === 'halo'
            ? new T.MeshBasicMaterial({
                map: haloTexture(),
                transparent: true,
                depthWrite: false,
                blending: T.AdditiveBlending,
                side: T.DoubleSide,
              })
            : lit
              ? new T.MeshBasicMaterial()
              : new T.MeshStandardMaterial({ flatShading: true })
      const mesh = new T.InstancedMesh(
        geometry[kind],
        material,
        matrices.length,
      )
      mesh.name = kind
      matrices.forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, colors[i])
      })
      result.add(mesh)
    }
    return result
  }
  function decorate(details: Details) {
    for (const part of details ?? [])
      add(part.shape, part.color, ...part.at, ...part.size, part.tilt)
  }
  return { add, group, finish, decorate }
}
