# Verification

For 0.10.0 use the [full gathering rehearsal](gathering.md). Earlier milestone checklists below refer to their own builds and historical menus.

Use Node 24 and a local installation of Google Chrome. Run `npm ci` from a clean checkout.

- `npm run typecheck` checks strict TypeScript. `npm run build` repeats it, validates public adventures and produces dist.
- `npm test` runs Vitest scene, address selection and live loopback Socket.IO tests. The server tests exercise malformed claims, duplicate joins, races, capacity and release.
- `npm run test:e2e` starts the quest on loopback port 5180 and a separate regression host on 5179. Run `TEST_PREVIEW=1 npm run test:e2e` after building to check the production files. The tests use Chrome at 1080p and touch-enabled phone pages. They check WebGL animation, fullscreen, the optional overlay, decoding a rendered QR, fourteen identities, label spacing at each count, a waiting fifteenth phone, slot reuse and the absence of TV renderer requests on phones.
- Inspect the PNGs in test-results after each run. The test QR targets loopback. A real scan from a second device needs the LAN server.

## M10 host review

From the clean M10 build directory, run `PORT=4200 npm run preview`. Use the printed TV URL and its QR on trusted Wi-Fi. Keep any checkout containing local submissions away from the server. Use only fictional cards. Leave this server and its built client unchanged for the whole run.

1. Try a muted 1080p TV and at least two phones. Invite someone without a phone. Start a stopwatch at **Start Christmas quest**. Confirm seven stops and read the first instructions from the couch. Build a defense and play the rescue. Check the defense carries over and the result waits.
2. Visit **Ask the Room**. Ask a guest for advice. Tap one choice, change it after hearing their reasoning and lock it in. Confirm other phones cannot answer. Try **Pass**, **Hint**, **No expert? Reveal**, a miss and a timeout across runs. Check the witness statement appears even after failure.
3. In **Workshop**, only the describer should see the full pattern. Have the room repeat it as the wrapper taps. Swap roles. Lock one phone or try Wi-Fi recovery, then resume the same tab. Check the captain can change, the timer continues and a replacement keeps the role. Try **Show one at a time** and solo **Hide & wrap**.
4. At **Snowfield**, use the practice pitch. Call the lane aloud. Have the room count down while the batter taps the lane and swings on **NOW**. Try early, late and **Untimed swing**. Land one hit after practice to get an order preview.
5. At dispatch check the witness note and seal. Vote, try the preview if earned and change the vote before sending. Stop timing at **Christmas saved!** Record headcount, elapsed minutes against 15–25, longest wait without a role, whether a guest changed an answer, confusing instructions, timing on Wi-Fi, enjoyment and any scrolling. Note sustained TV performance and HDMI sound separately.
6. Replay solo. Use **Captain → Skip task** at each stop, pass both office jobs and try **Guided finish**. Verify fresh clues on replay, exit, **Short quest**, both standalone adventures and exploration. Stop for host approval before any private adaptation.

The production Chrome tests use 320 × 568 touch controllers and skip village timers for the family challenge checks. Use `node tests/quest-soak.ts --light` for the real-clock fourteen-seat trip described below. These tests do not measure conversation or family play time.

## M9 host review

Allow 10–20 minutes for the short route and a quick replay. Use the [browser host](../README.md#host-the-village) from the clean M9 worktree. Use a separate port with `PORT=4199 npm run preview` and the newly printed TV URL. Keep the installed desktop and v0.9.2 installers intact.

1. On the target TV try 1080p, fullscreen and muted. Scan the QR with one phone. From here, use only phones for game controls. Tap **Start Christmas quest** in M9 or **Short quest** in M10. From the couch, identify the current and next stop. Read Ditto’s problem aloud. Does someone without a phone know what to watch for?
2. Visit the square. Start the clock, build a barrier at 6 and use **Captain → Finish building**. Check that a patrol turns back, the lantern is bright and the target is three gifts per starter. Deliver all three waves or let time run out. Help should keep the helper safe and resume should need a fresh drag.
3. Try **Captain → Show QR on TV**. Have a second phone join during rescue. Check the target stays fixed. Lock the captain’s phone and check the other phone takes over. Reopen the same tab within two minutes. Try a real Wi-Fi interruption. The old captain should return as a teammate.
4. Wait more than 20 seconds at the result. From the phone, visit dispatch, draw a reader and light the lantern. Have the room explain the rule and match the address. Try **Pass** or lock one detective’s phone. Check that nobody waits for a missing player. Vote differently, let the captain send a wrong order and watch it disappear from the phones. Discuss and solve it. Verify the flight, last joke and replay options.
5. Replay with a blank order. Skip building and rescue, pass the roles and try **Guided finish**. Confirm **Back to lobby**. Try Save Christmas, Cookie Caper and Explore village again. Check for leftover controls or clues. End by releasing every seat.
6. Record player count, time, readability, enjoyment, audio with HDMI, reconnect behavior and sustained FPS at `/?perf`. Repeat with `/?light&perf` if necessary. Stop the preview with Control-C. For rollback launch the preserved desktop and scan its fresh QR. A different server starts a fresh group.

After building, `node tests/quest-soak.ts` launches its own loopback server and Chrome at 1080p. Fourteen simulated seats build, move during a short frame sample, wait for the real five-minute deadline, reload after 21.5 seconds, play all three M10 games, check the label, vote, celebrate, replay and leave the quest. Add `--light` for light graphics or `--sample-only` to stop after 30 rescue readings. Keep other browser tests closed for performance comparisons. This is separate from the production Playwright suite.

## M7 host review

Use the [Christmas gathering checklist](gathering.md) for the 30-minute device rehearsal, three rounds, offline play, HDMI performance and timed rollback. Simulated controllers cannot sign off on these checks.

The Chrome suite includes three consecutive wins with different opening locations, offline request filtering, a lost phone transport while reading Help, seat expiry, joystick preference, reduced motion, lower resolution and a Web Audio signal check. The browser test server uses a five-second reservation. Normal hosts allow about two minutes.

For the extended automated rehearsal, build first and use two terminals. Keep other work off the machine when measuring frame rate.

```sh
HOST=127.0.0.1 PORT=4184 PUBLIC_ORIGIN=http://127.0.0.1:4184 npm run preview
```

```sh
node tests/soak.ts --rehearsal
```

This alternates the public adventures in one 1080p Chrome tab with sound, fourteen simulated controllers and all sites occupied. It waits for real build deadlines, five-minute timeouts and lobby returns for at least three rounds and 30 minutes. The players steer in rows to keep the timeout deterministic. Use `--light` to exercise the lower-resolution path. The final captures are under `playwright-report/soak/`. Stop the preview afterwards.

## M6 host review

Use the [production preview](../README.md#host-the-village) on a trusted network. One phone is enough. For performance, use the TV path `/?perf` at 1080p and note sustained FPS and any dips below 30. Allow around seven minutes for the first round.

1. Scan and pick **Holly**. On the captain’s phone change **Adventure** to **Cookie Caper**. Find Waffles’ heart, ears and red bow on the TV. Check the text from the couch. Reload the phone. The selection and seat should survive.
2. Start rescue. Have a new player explain what went wrong, which tool slows Crumbot and how to deliver a cookie. Try the guide, optional narration and the power instructions. Build a Honey lamp at 6. Check the preview, badge and lamp. Try finishing early from the phone.
3. Expect two cookies solo or two per active starter. Carry the golden cookie into the sleigh outline. Check Crumbot’s key and pace in the glow. Tap **Flour Puff** near the second batch to thaw it. Check the four-second recharge. Try **Help**, resume, lock and reconnect. Confirm the same goal and costume.
4. Finish, check the punchline, then **Play again**. Expect a fresh board with Sugar gate and Honey lamp. Return to the lobby. Choose **Save Christmas** and verify Holly, gifts, Snowburst and three waves. With another phone, check only the captain can choose. Sleep that phone and check handoff. A late join during rescue should leave the target unchanged.
5. Follow the [fictional revision exercise](content.md#try-one-change-between-rounds) on loopback. Check the altered goal and key. Keep the previous server available. A normal preview should offer only two stories. Save any private notes outside the repository. Report physical checks, approval and elapsed human time separately.

For a repeatable automated load sample, start `HOST=127.0.0.1 PORT=4184 npm run preview` after building. In another terminal run `node tests/soak.ts --sample-only --hunt`. Use a public server only. The script writes local captures and joins fourteen simulated players. It waits a full minute for the board and samples the rescue at 1080p. Stop the preview afterwards.

The approved M5 fallback on the delivery Mac is `cd dist-m5-approved` followed by `PORT=4175 npm run preview`. It contains matching client and server files and uses the parent dependencies. Open that TV URL and rejoin from its QR. Elsewhere follow [rollback](#rollback) with `d306dc7`.

## M5 host review

The host [validated single-player mode and approved M5](journey/m5.md#host-validation-and-approval) on December 20, 2026. The cooperative checks below remain available for a future group playtest.

Use the [production preview](../README.md#host-the-village) with a fullscreen HDMI TV at 1080p. Open `/?perf` to measure FPS. One phone is enough for the complete rescue. For the cooperative checks use two phones, ideally one Safari and one Chrome. Allow about seven minutes per round plus joining and discussion.

**Solo check.** Join with one phone, start the rescue, build a defense and use **Captain → Finish building**. Verify a three-gift goal and a five-minute clock. Deliver one gift per wave, thaw the last with Snowburst, then replay from the phone. Try a restart. Invite a friend during rescue and verify the goal stays at three until the next round.

**Cooperative checks**

1. Pick helpers and let the captain start. Read Holly’s briefing aloud or try optional narration. Check whether a new player can explain each tool. Skip the briefing on a later round and see if the TV still gives enough direction.
2. On both phones tap **6**. Check the dashed preview and extra count on the TV. Confirm together. Only one structure should appear. The other phone should explain who built there. Check that a replacement leaves the original intact until confirmation. Try both phone orientations.
3. Put a candy cane at **6** and a lantern at **5**. Look for a check and the correct badge at each. Reload one phone and the TV. Lock the captain’s phone, check the captain handoff and reopen the same tab. Try adding a player through the captain’s QR during the build.
4. Wait the full minute. The board should clear its numbers, keep both structures and switch phones to movement. Check five full minutes and three gifts per active starter. Try another round with only one active phone at zero. Check that rescue begins automatically. If all phones sleep at zero, wake one to start.
5. Watch the first purple patrol from the left. It should slow in the lantern ring and turn before crossing the barrier. Walk through the defenses, deliver a gift, try Help, then clear the waves. Check the placard, ice, carrier badges and remaining time from the couch. Compare with a round without any structures using **Captain → Finish building** immediately.
6. Restart, replay and return to the lobby. Expect a fresh plan on restart and replay, and no structures in solo exploration. Try more phones if available. Record visible lag, sustained FPS (target at least 30), any confusing or obstructed indicators, whether everyone had time to contribute and which strategy felt useful. Record validation and approval separately.

To return to approved M4 on the delivery Mac, stop M5 and run `cd dist-m4-approved` followed by `PORT=4175 npm run preview`. The ignored local copy contains the original client build and matching server sources and can use the parent dependencies. On a fresh checkout use the [rollback procedure](#rollback) with commit `a00f75f` and a separate worktree. Open the other TV URL and rejoin.

## M5 automated checks

Vitest exercises site coverage, validation, atomic replacement, server races, deadlines, a sleeping solo phone, the frozen rescue goal, barrier reflection and non-stacking lanterns. Chrome exercises a solo win and replay, a shared preview, occupied-site feedback, phone and TV reload, early start, steering and Snowburst, full victory with a barrier, replay and restart. The optional performance script below now builds fourteen structures and waits for the actual one-minute transition before measuring rescue.

## M4 verification

Vitest exercises contested pickup, one gift per helper, scoring, release, late arrivals, temporary protection, slowdown, stun range and recharge, clear patrol paths and sites, two- and fourteen-player scoring, deadlines and result stability. Live Socket.IO tests check start authority, the minimum team, socket-bound bursts and a carrier disconnect.

The rescue Playwright flow uses Chrome touch events and a simulated teammate sending normal steering and burst requests. It checks portrait and landscape controls, pickup, delivery, TV reload, a six-gift win across all three waves, replay and returning to the lobby. A second flow uses two phone contexts to start and manage a rescue, steer and burst with two fingers, simulate a hidden phone and reconnect the same controller tab with its gift. The browser suite uses a shorter seat reservation to verify cleanup between tests.

For an optional five-minute timeout and performance check, build first. Run these in separate terminals from the repository root, with other browser tests stopped.

```sh
HOST=127.0.0.1 PORT=4184 PUBLIC_ORIGIN=http://127.0.0.1:4184 npm run preview
```

```sh
node tests/soak.ts
```

This runs one 1080p Chrome TV with fourteen simulated Socket.IO controllers steering across the starting rows and firing bursts. It samples the overlay about once a second, waits for defeat on the actual server clock and checks the automatic return with all seats intact. Inspect `playwright-report/soak` before another Playwright run. Stop the preview with Control-C. Other browser workloads can affect these measurements. Append `--sample-only` for the full build minute followed by about 30 seconds of rescue rendering without waiting for timeout.

## M4 host review

1. Build and run the [production preview](../README.md#host-the-village). Open the 1080p HDMI TV in fullscreen with `/?perf`. Join with two phones, ideally Safari and Chrome, and leave the Mac alone for the rest of the round.
2. On the captain’s phone, start the briefing, turn pages and start the game. Confirm the TV shows each page and starts at five minutes. Use the captain menu to show a QR, restart and return to the lobby. Check that the whole result card is centered on the TV. Try a replay after winning and after a timeout.
3. Try both joystick modes. After a drag that starts off center, switch back and check that the fixed stick is centered. In floating mode, start drags from different spots, steer with one thumb and tap Snowburst with the other. Try dragging off the action, lifting, interrupting the gesture, and landscape. Haptics are optional and vary by device.
4. Collect a gift, confirm it travels with the helper, and walk into the sleigh’s gold outline. Watch the score above the sleigh from the couch. Carry a gift past a second one and check that brushing it does not trap the player. Walk across the now open area in front of the tree during rescue. Check that the decorative gift pile still blocks movement in practice.
5. Lock the captain’s phone while they carry a gift. Look for Zzz and check that the other phone becomes captain. Unlock and try briefly cutting Wi-Fi. The same badge and gift should return after reconnection, without movement until a fresh drag. Also try Help, expiry after about two minutes, and explicitly leaving to free a seat.
6. Play all three waves. Time the round, check whether the wave changes are easy to notice, and try one helper thawing gifts while the other covers them. Compare enjoyment and duration with the earlier round. Record sustained TV FPS, slow points and any hard-to-read indicators.

To compare with the prior M4 build, use the [rollback procedure](#rollback) with commit `562d7ea` and a separate worktree. The ignored `dist-m4-couch-baseline/` contains its client build.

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

## M11 host review

1. Use a clean production build and follow the [preview instructions](../README.md#rehearse-an-external-quest). Start with fiction. Check the short route, standalone choices and a nine-stop trip.
2. Review the external version privately with an adult on loopback. Keep captures off. Check each approved idea for permission, recognition, humor, payoff and accuracy. Review every card in the file since a trip samples alternatives. Record only the outcome publicly.
3. On trusted Wi-Fi scan the QR from at least two phones. Time departure through celebration, including discussion. Aim for 15–25 minutes. Note long waits. Ask a guest without a phone to influence an answer. Try pass, help, phone lock and captain transfer.
4. Let a round fail. Confirm Santa’s cookie order survives. Try a successful thaw and delivery, a stamp, wrong vote, retry and guided finish. Replay and return to the lobby. Check that Cookie Caper still works independently.
5. Check muted couch readability, HDMI, recovery after a Wi-Fi interruption and play without internet. Measure sustained frame rate on the target TV. Keep the approved fallback available. Stop the preview after play.
