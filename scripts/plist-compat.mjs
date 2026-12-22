import { build, parse } from 'plist'

// Builder preserves Buffers when sorting a plist, but treats plain Uint8Arrays
// as dictionaries. Keep binary fields intact when rewriting Mac metadata.
function restoreBuffers(value) {
  if (value instanceof Uint8Array) return Buffer.from(value)
  if (Array.isArray(value)) return value.map(restoreBuffers)
  if (value && typeof value === 'object' && !(value instanceof Date))
    for (const key of Object.keys(value)) value[key] = restoreBuffers(value[key])
  return value
}

export * from 'plist'
export default { build, parse: (input, options) => restoreBuffers(parse(input, options)) }
