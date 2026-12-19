# Delivery backlog

Use the approved order. Budget the original M1–M7 work at 20 hours plus up to ten for contingency, balancing and polish. Protect the complete rescue loop at M4. Stop after each delivery until the host validates it and approves the next one.

| Increment | Hours | Depends on | Acceptance | Verification |
| --- | ---: | --- | --- | --- |
| **M1 Christmas on the TV — approved** | 3 | Approved design | Fullscreen snowy village, illuminated cottages, decorated trees, hero, sleigh and animated snow at 1080p, at least 30 FPS on TV | Build, unit and Chrome tests passed. Cast to TV and approved by project owner. [Capture and measurements](journey/m1.md). |
| **M2 Join the village — approved** | 2.5 | M1 | QR join, distinct identities, up to eight phones, graceful ninth rejection | Socket tests and Chrome QR scan with eight simulated controllers, ninth full screen and seat reuse passed. Physical join tested on M2.1. |
| **M2.1 Room for fourteen — approved** | — | M2 | Keep the original lineup through eight, support fourteen distinct helpers in two rows and let a fifteenth wait | Socket tests, Chrome picker, QR, count transitions, seat reuse and 1080p capture review. The host connected three players with the TV attached via HDMI and observed no rendering slowdown. |
| **M3 Move together — approved** | 3 | M2.1 | Authoritative joystick movement, solid scenery, safe stops after input loss | Movement, collisions, silence and recovery tests passed. Chrome exercised two and fourteen simultaneous touch controllers. The host reported acceptable performance with two players on an HDMI-connected TV. |
| **M4 Save Christmas — manually validated** | 4 | M3 | Timed collection, delivery, enemy, snowburst, win, loss and replay | Deterministic simulations, Chrome playthroughs and [host playthrough and follow-up checks](testing.md#m4-host-review) |
| M5 Build together | 2 | M4 | Timed barriers and lanterns on valid sites with consistent conflict handling | Simultaneous placement tests and a build-to-rescue round |
| M6 Family experiment | 1.5 | M4 | Secret Christmas Scavenger Hunt. Add a helper and enemy variant through reusable content and scenario data | Validate definitions, test privately, demonstrate both variants and try a new idea between rounds |
| M7 Gathering release | 4 | M5 and M6 | Audio, feedback, onboarding, reconnect and offline recovery | Three rounds, 30-minute device rehearsal and rollback within two minutes |
| M8 Desktop packaging and distribution | TBD | M7 | Standalone Electron installers for Intel and Apple Silicon Macs and Windows, with phone joining intact | Test install, start, scan, play, quit and restart on each target. Verify the release workflow and browser regression suite. |

## M4 review gate

The host reported that new players need clearer instructions. This M4 refinement adds an illustrated guide, a skippable briefing, optional speech and contextual hints. A phone captain can start a rescue with 2–14 active helpers. Each team gets five minutes to deliver three presents per starter. The round accepts late joiners, drops gifts on departure, and offers replay or a return to the lobby. Solo exploration remains available. See the [journal](journey/m4.md) for verification and performance observations.

Node 24 clean install, strict production build, standalone Oxlint and 26 Vitest tests passed. All four Chrome tests passed against development and preview, including touch steering during a burst, a six-gift victory and replay. Two production Chrome runs exercised the five-minute timeout and automatic return with fourteen simulated controllers. The isolated run averaged 54.3 FPS at 1080p, with a minimum of 44.6. The earlier run overlapped other tests and had 14 samples below 30 FPS. The TV chunk still triggers a size warning at 919 kB before compression.

The onboarding refinement passed 26 Vitest tests and all five Chrome tests against development and production. Browser tests covered the guide, briefing navigation, skip, cancellation, timer start and unavailable-speech fallback. The [physical playthrough](testing.md#m4-host-review), couch readability, balance for inexperienced players and sustained target-TV performance are pending. No approval for M5 or any later work is implied.

The phone Help extension passed a clean build, 28 Vitest tests and six production Chrome tests. Two simulated phones checked independent and simultaneous sleep. Socket tests covered pass-through, ignored steering and actions, a sleeping carrier and safe wake placement. The host still needs to check Help on real phones.

The two-player host playtest praised the village’s charm and found that reaching for the Mac, hunting for the score and looking down at fixed phone controls interrupted play. Phone lock also removed a helper, and the previous rescue held interest for about 30 seconds. The couch refinement adds phone captain controls, seat recovery, floating controls, visible cargo, a sleigh placard and three waves. Clean build, 30 Vitest checks and seven production Chrome tests passed. A short isolated 14-controller rescue averaged 53.9 FPS at 1080p on the development Mac. The host confirmed gameplay in a family playtest. The follow-up playtest surfaced a clipped TV results card and an offset fixed joystick after switching modes. Both appeared in browser regression tests and were fixed. The planter and its collision footprint were removed from rescue in response to playtest feedback. The [host review](testing.md#m4-host-review) covers real phone recovery, TV performance and pacing for future sessions.

## Future work

Revisit more distinct scenarios, richer cooperative roles and additional enemy behavior after the next family playtest. Keep building mechanics in M5, personalized scenarios in M6, and longer recovery and device rehearsals in M7.

### M6 — Family experiment

Plan the [Secret Christmas Scavenger Hunt](game-design.md#m6--secret-christmas-scavenger-hunt) before the gathering. Keep the surprise, original photographs, family details and personalized content private. Rehearse one helper, one enemy variant and a scenario using existing behaviors, with generic examples for public tests. Confirm the base game still works without private files and inspect the public changes and artifacts for leaks. Reveal the game at Christmas, then let the cousins suggest changes for an adult to test between rounds. The 1.5 hours above was the original variant experiment budget. Collection and preparation time are unestimated.

### M8 — Desktop packaging and distribution

After M7, bundle the renderer, assets and local game server in Electron. Start and stop the server with the application. Retain local multiplayer, QR joining from phones on the same network, and the existing npm browser development and hosting workflow. Plan automated GitHub Actions builds and GitHub Release distribution. Include a security review, signing and macOS notarization in the [packaging plan](architecture.md#m8-packaging-plan). Verify a clean installation on each platform, correct QR addressing, port release after exit, no orphan processes, valid signatures and no private content in installers. This work is outside the original budget.

## M3 approval

The first helper unlocks **Explore village** for solo testing. Up to fourteen players can join. The TV can return the team to the lobby. The server advances at 20 Hz and stops using steering after 250 ms of silence. Its 15 Hz position updates go to the TV. A lost connection can take longer to release a seat. Rejoining requires picking again. Full identity recovery remains in M7.

Clean installation, strict TypeScript, production build, standalone Oxlint, 17 Vitest tests and three Chrome Playwright tests passed. The TV chunk still triggers a size warning at 913 kB before compression. A [1080p production capture](journey/m3.md) with fourteen joysticks held recorded 55.8 FPS. A separate 30-second simulation averaged 59.97 FPS on the final build. The earlier run included a 28.6 FPS sample.

The two-player HDMI playtest was qualitative. [Physical disconnect recovery and sustained TV performance with larger groups](testing.md#m3-host-review) remain unconfirmed. The host manually validated and approved M3 at `5f94d6b` and authorized M4.

## M2 approval

M1 remains approved at `e28bc4d`. The original build was saved separately. M2 passed clean installation, strict TypeScript, production build, standalone Oxlint, seven Vitest checks and both Playwright tests against development and preview. A [1080p preview sample](journey/m2.md) with eight helpers measured 59.7 FPS. The TV bundle still carries a size warning.

The M2.1 capacity change is separate from the eight-player checkpoint at `351ec71`. Eight Vitest checks passed. Chrome verified that the phone picker fits at 375 × 667 and that labels stay separate at each player count up to fourteen. See [captures and performance](journey/m2-1.md).

The host confirmed that two physical phones joined the lobby and selected characters on M2.1. In a follow-up HDMI TV playtest, three players connected without visible slowdown. The host reported no FPS measurements. The fourteen-player lineup has been [tested in Chrome](journey/m2-1.md) and still needs a [couch readability check](testing.md#m2-host-review). Disconnects release helpers when detected. Rejoining requires a new pick until M7. The host approved M2 including the fourteen-player lobby at `f5dbd08` and authorized M3.
