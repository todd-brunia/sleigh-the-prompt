# Verification

Use Node 24 and a local installation of Google Chrome. Run npm ci from a clean checkout.

- `npm run build` checks strict types and produces dist.
- `npm test` runs Vitest for repeatable scene generation inputs and helper scale, grounding and batching.
- `npm run test:e2e` starts or reuses Vite on 127.0.0.1 port 5173. Ensure any existing server there is this project. Playwright checks the 1080p canvas, active WebGL program, changing screenshots, fullscreen controls and browser errors. Inspect village.png under test-results. Screenshot checks are smoke tests and cannot judge visual quality.

## M1 host review

1. Connect the TV via HDMI or USB-C. Select 1920 × 1080 at 60 Hz if available. Use Chrome at 100% zoom.
2. Open the app using the [README](../README.md) and enter fullscreen. Compare with the [reference capture](journey/m1.png) from the couch. Check title, moon, star, hero, sleigh and cottage framing for clipping or overscan.
3. Watch the drifting snow and helper for a minute. Check that colored ornaments and warm windows remain legible. Use Chrome DevTools' Rendering panel with Frame rendering stats and undocked tools to check for sustained 30 FPS or better.
4. Exit and re-enter fullscreen. Reload and confirm the scene returns without network assets. Record TV resolution, observed performance, visual concerns and approval in the backlog.

For later milestones add independent Vitest mechanics tests, Socket.IO integration tests, Playwright phone and lobby flows and real Safari and Chrome touch testing. Rehearse on the gathering Wi-Fi with two through eight players, screen locking, reconnect and rollback.
