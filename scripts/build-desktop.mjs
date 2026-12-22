import { build } from 'esbuild'
await build({ entryPoints: ['desktop/main.ts'], outfile: 'desktop-dist/main.cjs', bundle: true, define: { 'import.meta.dirname': '__dirname' }, platform: 'node', format: 'cjs', external: ['electron'], target: 'node22' })
