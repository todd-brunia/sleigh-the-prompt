import { cookieCaper } from '../src/game/content/cookie-caper.ts'
import { loadScenarios } from '../src/server/content.ts'

const [action, file, ...extras] = process.argv.slice(2)
if (action === 'example' && file === undefined) {
  console.log(
    JSON.stringify(
      { ...cookieCaper, id: 'practice', title: 'Practice Caper' },
      null,
      2,
    ),
  )
} else if (action === 'check' && !extras.length) {
  try {
    const scenarios = loadScenarios(file)
    console.log(`Validated ${scenarios.length} adventures.`)
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Invalid scenario.')
    process.exitCode = 1
  }
} else {
  console.error(
    'Use node scripts/scenario.ts example or check [absolute JSON path].',
  )
  process.exitCode = 1
}
