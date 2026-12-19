# Sleigh the Prompt

Build a welcoming 2–14 player Christmas adventure for a shared TV and phone controllers. Favor a reliable family playtest and a beautiful village over engine features. Read [game design](docs/game-design.md), [architecture](docs/architecture.md) and [the backlog](docs/backlog.md) before changing behavior.

- Deliver one approved increment at a time. Respect the backlog's dependencies and acceptance checks. Stop for human validation before starting the next milestone. Preserve a known-good playable build while testing changes separately.
- Use Node 24, npm, strict TypeScript, React, Vite and Three.js via React Three Fiber. Use named, focused modules, explicit units and typed data. Keep frame updates out of React state. Use Drei selectively.
- Keep TV presentation in src/client/display and visuals in src/client/rendering. Future controller and network clients send intent. Only src/server owns the Socket.IO session and advances the pure simulation in src/game. Keep shared wire types in src/shared. Never import browser, rendering or transport code into mechanics.
- Extend src/game/content with small typed definitions and existing behaviors first. Add focused functions and tests for novel mechanics. Avoid speculative registries, editors and runtime AI. An adult tests family ideas between rounds.
- Follow [visual and licensing guidance](docs/assets.md). Check readability from the couch and performance on the target TV. Record provenance before committing any asset.
- Use npm ci, npm run build, npm test and npm run test:e2e. Test rules with Vitest independently of rendering and browser flows with Playwright. Inspect rendered output. Report unperformed checks and leave physical validation to the host.
- Update the backlog with evidence, limitations and approval status. Keep README commands current, record consequential decisions in architecture and add a short [journey entry](docs/journey/) with prompt, model if known, result and lessons. Omit private family details and local addresses.
