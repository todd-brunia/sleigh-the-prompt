export const lobbyCamera = {
  position: [0, 8, 22] as [number, number, number],
  rotation: [-0.19, 0, 0] as [number, number, number],
  fov: 40,
}
const rowZ = 6
// Project the fixed row onto the TV so name tags stay aligned on resize.
const [, height, cameraZ] = lobbyCamera.position
const tilt = -lobbyCamera.rotation[0]
const depth = (cameraZ - rowZ) * Math.cos(tilt) + height * Math.sin(tilt)
const halfFovRadians = (lobbyCamera.fov * Math.PI) / 360
const vhPerUnit = 50 / (depth * Math.tan(halfFovRadians))

// Keep up to four helpers beside the sleigh, then use the square.
export function lineup(count: number, index: number) {
  const largeGroup = count > 4
  const spacing = largeGroup ? 11 / (count - 1) : 1.85
  const x = (largeGroup ? 0 : -2.1) + (index - (count - 1) / 2) * spacing
  const scale = count <= 1 ? 1 : largeGroup ? 0.7 : 0.87
  return { x, z: rowZ, scale, offsetVh: x * vhPerUnit }
}
