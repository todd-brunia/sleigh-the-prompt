# Verification

Use Node 24 and a local installation of Google Chrome. Run `npm ci` from a clean checkout.

- `npm run typecheck` checks strict TypeScript. `npm run build` repeats it and produces dist.
- `npm test` runs Vitest scene, address selection and live loopback Socket.IO tests. The server tests exercise malformed claims, duplicate joins, races, capacity and release.
- `npm run test:e2e` starts an isolated development lobby on loopback port 5179. Run `TEST_PREVIEW=1 npm run test:e2e` after building to check the production files. The tests use Chrome at 1080p and touch-enabled phone pages. They check WebGL animation, fullscreen, the optional overlay, decoding a rendered QR, fourteen identities, label spacing at each count, a waiting fifteenth phone, slot reuse and the absence of TV renderer requests on phones.
- Inspect the PNGs in test-results after each run. The test QR targets loopback. A real scan from a second device needs the LAN server.

## M4 verification

Vitest exercises contested pickup, one gift per helper, scoring, release, late arrivals, temporary protection, slowdown, stun range and recharge, clear patrol paths and sites, two- and fourteen-player scoring, deadlines and result stability. Live Socket.IO tests check start authority, the minimum team, socket-bound bursts and a carrier disconnect.

The rescue Playwright flow uses Chrome touch events and a simulated teammate sending normal steering and burst requests. It checks portrait and landscape controls, simultaneous steering and action, pickup, delivery, TV reload, a six-gift win, replay and returning to the lobby.

For an optional five-minute timeout and performance check, build first. Run these in separate terminals from the repository root, with other browser tests stopped.

```sh
HOST=127.0.0.1 PORT=4184 PUBLIC_ORIGIN=http://127.0.0.1:4184 npm run preview
```

```sh
node tests/soak.ts
```

This runs one 1080p Chrome TV with fourteen simulated Socket.IO controllers steering across the starting rows and firing bursts. It samples the overlay about once a second, waits for defeat on the actual server clock and checks the automatic return with all seats intact. Inspect `test-results/soak` before another Playwright run. Stop the preview with Control-C. Other browser workloads can affect these measurements.

## M4 host review

1. Run the [production preview](../README.md#host-the-village) on the Mac with the HDMI TV at 1080p. Open the TV with `/?perf`, enter fullscreen and scan with two phones on the same Wi-Fi. Try Safari and Chrome. Confirm one player can practice but needs another helper to start a rescue.
2. Open **How to play** and check that its pictures and instructions are readable from the couch. Choose **Start rescue**, read Holly’s briefing and optionally try **Read aloud**. Check that the subtitles remain visible if speech is unavailable. Use **Next**, **Back**, **Cancel** and **Skip & start**, and confirm the timer starts only when the team begins. Look for five minutes and a goal of six. From the couch, match both badges to the phones. See whether a new player can find a floating red gift and walk it to the gold line around the sleigh without coaching. Try passing over a second gift before delivering.
3. Steer and tap **Snowburst** with a second thumb. Look for an expanding ring, nearby troublemakers in ice and a five-second recharge. Let one thaw and bump a carrier. Check the dropped gift, brief slowdown, teammate pickup and recovery. Try both phone orientations.
4. Tap **Help** while steering with a gift. Check for **Zzz**, no movement or drops during a bump, and continued team progress. Walk through the sleeper and stand there. Choose **Resume Playing**, check for a clear spot and wait before dragging again. Try both phones sleeping together, then leave Help open through a result and replay. Check the shorter guide in exploration. Leave while carrying. A teammate should see the dropped gift and the same goal. Rejoin through **Invite**, pick a free helper and reload the TV. Check the timer keeps running. Try a real Wi-Fi interruption and allow time for disconnect detection.
5. Finish the deliveries together. Check the result on TV and phones, then select **Play again**. Confirm a new timer, empty hands, ready buttons and a goal based on the new starting team. Let the next round expire. Look for the team total, automatic lobby return after 20 seconds and retained badges. Check **Lobby** during another game.
6. Try a larger group if available. Record player count, usual FPS and dips, frame interval, draw calls and triangles, and any hard-to-read symbols, lag or frustration. Aim for sustained 30 FPS or better. Record the host’s verdict before starting M5.

For rollback use the [separate worktree procedure](#rollback) with commit `5f94d6b` and directory `../sleigh-m3`. The ignored `dist-m3/` is a client backup only. Match the M3 client with its own server.

## M3 host review

The automated suite covers movement speed and dead zone, malformed vectors, contact and sliding, a crowded square, the server timeout, socket ownership, departure, and the walk cycle. Playwright holds fourteen touch joysticks together and checks two independently moving controllers, touch cancellation, focus loss, departure while moving, rejoining and returning to the lobby.

For a solo check, open the TV and confirm **Explore village** is disabled until you pick a helper. Join from one phone, start exploration, steer and lift to stop. Use **Invite** to bring in another player, or leave with the only phone and confirm the TV returns to the empty lobby.

1. Start the [production preview](../README.md) on the MacBook with the HDMI TV at 1080p. Open the TV URL with `/?perf`, enter fullscreen and join from two phones on the same network. Use Safari and Chrome if available. Confirm the original picker, hats and symbols match.
2. Select **Explore village** on the TV. Walk both helpers at once in opposite directions. Drag gently, then fully, and try diagonals. Check the response time, turns, steps and badges from the couch. Check the phone joystick in portrait and landscape.
3. Walk into the cottage fronts, gifts, pines, sleigh, perimeter rails and each other. Try sliding along a face, rounding a corner and moving away. Confirm that nobody can leave the square. Names should give way to symbols in a crowd.
4. Lift one thumb while the other phone keeps steering. Switch apps or lock the phone mid-drag, then return and start a new drag. Cut Wi-Fi mid-drag. The server stops using stale input after 250 ms. Allow for TV smoothing and network delay. Socket.IO may take longer to detect a dropped connection and free the spot. No player should keep walking indefinitely.
5. Reconnect and pick a free helper. Try **Invite** to join while others move. Reload the TV, then choose **Lobby** and explore again. Confirm connected identities persist and nobody moves without new input.
6. Observe at least a minute with simultaneous movement. Try more phones when available. Record typical FPS, drops, frame interval, calls, triangles, player count, TV settings and any visible lag. Check for sustained 30 FPS or better and confirm whether the square remains readable. Report any concerns before approving M3.

To compare with the approved fourteen-player client **and** server, use the [rollback procedure](#rollback) with `f5dbd08` in a different directory. The saved `dist-m2-1/` on the development Mac contains the client only.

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
