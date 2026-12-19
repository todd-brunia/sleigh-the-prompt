# Verification

Use Node 24 and a local installation of Google Chrome. Run `npm ci` from a clean checkout.

- `npm run typecheck` checks strict TypeScript. `npm run build` repeats it and produces dist.
- `npm test` runs Vitest scene, address selection and live loopback Socket.IO tests. The server tests exercise malformed claims, duplicate joins, races, capacity and release.
- `npm run test:e2e` starts an isolated development lobby on loopback port 5179. Run `TEST_PREVIEW=1 npm run test:e2e` after building to check the production files. The tests use Chrome at 1080p and touch-enabled phone pages. They check WebGL animation, fullscreen, the optional overlay, decoding a rendered QR, fourteen identities, label spacing at each count, a waiting fifteenth phone, slot reuse and the absence of TV renderer requests on phones.
- Inspect the PNGs in test-results after each run. The test QR targets loopback. A real scan from a second device needs the LAN server.

## M2 host review

1. Start preview using the [README](../README.md). Use the TV URL with `/?perf` in fullscreen at 1920 × 1080. Confirm that the title, tree, sleigh, hero and QR are legible from the couch.
2. Scan with two physical phones on the same network, ideally Safari and Chrome. Check the printed link as a fallback. Both should see the chooser. Try the same helper together, then pick a different available badge on the other phone.
3. Confirm two helpers appear on TV. Match names, hat colors and symbols to the phones. Reload the TV and check that both remain. Leave on one phone, check the other stays in place on the roster and reclaim the released badge. Closing a tab should also free its slot once the server detects disconnection.
4. Use extra controller tabs to compare eight helpers in one row with nine, thirteen and fourteen in two staggered rows. Match both end helpers to their badges. Try a fifteenth controller. It should show **Village full** until a spot opens. Watch the snow, badges and faces for clipping or overlap.
5. Keep the TV in the foreground for a minute while hosting. Record resolution, player count, FPS range, frame interval, draw calls and triangles. Look for sustained 30 FPS or better. Check fullscreen exit and return. Remove `?perf` for normal play. Record approval or issues in the backlog without network addresses.

### Rollback

The eight-player M2 checkpoint is `351ec71`. To compare without disturbing the current checkout, run the following from the repository root. Open the TV URL from that separate server. Both server and client need to match the same helper list.

```sh
git worktree add --detach ../sleigh-m2 351ec71
cd ../sleigh-m2
npm ci
npm run build
PORT=4175 npm run preview
```

The approved M1 commit is `e28bc4d`. On the delivery Mac the original build was copied to ignored `dist-m1/` before rebuilding. Run `npx vite preview --outDir dist-m1 --port 4174` from this checkout to view it separately. On another machine, use a separate checkout of that commit and follow its README.

## M1 host review

1. Connect the TV via HDMI or USB-C. Select 1920 × 1080 at 60 Hz if available. Use Chrome at 100% zoom.
2. Open the app using the [README](../README.md) and enter fullscreen. Compare with the [reference capture](journey/m1.png) from the couch. Check title, moon, star, hero, sleigh and cottage framing for clipping or overscan.
3. Watch the drifting snow and helper for a minute. Check that colored ornaments and warm windows remain legible. Use Chrome DevTools' Rendering panel with Frame rendering stats and undocked tools to check for sustained 30 FPS or better.
4. Exit and re-enter fullscreen. Reload and confirm the scene returns without network assets. Record TV resolution, observed performance, visual concerns and approval in the backlog.
