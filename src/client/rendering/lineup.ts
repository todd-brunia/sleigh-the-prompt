export const lobbyCamera = {
  position: [0, 8, 22] as [number, number, number],
  rotation: [-0.19, 0, 0] as [number, number, number],
  fov: 40,
}

const [, height, cameraZ] = lobbyCamera.position
const tilt = -lobbyCamera.rotation[0]
const halfFovRadians = (lobbyCamera.fov * Math.PI) / 360

// Project each row onto the TV so badges stay centered at the helpers' feet.
function vhPerUnit(z: number) {
  const depth = (cameraZ - z) * Math.cos(tilt) + height * Math.sin(tilt)
  return 50 / (depth * Math.tan(halfFovRadians))
}

export function sceneryZ(count: number) {
  return count > 8 ? -11.5 : count > 4 ? -2.5 : 0
}

export function lineup(count: number, index: number) {
  if (count > 8) {
    // Stagger the rows by half a column, even when both have seven helpers.
    const frontCount = Math.ceil(count / 2)
    const back = index >= frontCount
    const columns = back ? count - frontCount : frontCount
    const column = back ? index - frontCount : index
    const shift = count % 2 ? 0 : back ? -0.25 : 0.25
    const offsetVh = (column - (columns - 1) / 2 + shift) * 15
    const z = back ? -1.6 : 6
    return {
      x: offsetVh / vhPerUnit(z),
      z,
      scale: back ? 0.7 : 0.5,
      offsetVh,
      topVh: back ? 70 : 90.5,
    }
  }

  // Keep up to four helpers beside the sleigh, then use the square.
  const largeGroup = count > 4
  const spacing = largeGroup ? 11 / (count - 1) : 1.85
  const x = (largeGroup ? 0 : -2.1) + (index - (count - 1) / 2) * spacing
  const scale = count <= 1 ? 1 : largeGroup ? 0.7 : 0.87
  return { x, z: 6, scale, offsetVh: x * vhPerUnit(6), topVh: 90.5 }
}
