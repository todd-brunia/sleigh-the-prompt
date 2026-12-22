import { registerHooks } from 'node:module'

// Builder 27 and its signing tools still import plist's pre-v5 default export.
// Scope the adapter to this CLI process. The adapter imports the real package.
const adapter = new URL('./plist-compat.mjs', import.meta.url).href
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'plist' && context.parentURL !== adapter)
      return { url: adapter, shortCircuit: true }
    return nextResolve(specifier, context)
  },
})

await import('../node_modules/electron-builder/cli.js')
