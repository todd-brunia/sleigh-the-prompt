# Delivery backlog

Use the approved order. Budget 20 hours plus up to ten for contingency, balancing and polish. Protect the complete rescue loop at M4. Stop after each delivery until the host validates it and approves the next one.

| Increment | Hours | Depends on | Acceptance | Verification |
| --- | ---: | --- | --- | --- |
| **M1 Christmas on the TV — approved** | 3 | Approved design | Fullscreen snowy village, illuminated cottages, decorated trees, hero, sleigh and animated snow at 1080p, at least 30 FPS on TV | Build, unit and Chrome tests passed. Cast to TV and approved by project owner. [Capture and measurements](journey/m1.md). |
| **M2 Join the village — approved** | 2.5 | M1 | QR join, distinct identities, up to eight phones, graceful ninth rejection | Socket tests and Chrome QR scan with eight simulated controllers, ninth full screen and seat reuse passed. Physical join tested on M2.1. |
| **M2.1 Room for fourteen — approved** | — | M2 | Keep the original lineup through eight, support fourteen distinct helpers in two rows and let a fifteenth wait | Socket tests, Chrome picker, QR, count transitions, seat reuse and 1080p capture review. The host connected three players with the TV attached via HDMI and observed no rendering slowdown. |
| **M3 Move together — two-player TV playtest complete** | 3 | M2.1 | Authoritative joystick movement, solid scenery, safe stops after input loss | Movement, collisions, silence and recovery tests passed. Chrome exercised two and fourteen simultaneous touch controllers. The host reported acceptable performance with two players on an HDMI-connected TV. |
| M4 Save Christmas | 4 | M3 | Timed collection, delivery, enemy, snowburst, win, loss and replay | Deterministic simulations and a physical playthrough |
| M5 Build together | 2 | M4 | Timed barriers and lanterns on valid sites with consistent conflict handling | Simultaneous placement tests and a build-to-rescue round |
| M6 Family experiment | 1.5 | M4 | Add one new helper and enemy variant without infrastructure changes | Validate definitions, run regression suite and demonstrate both changes |
| M7 Gathering release | 4 | M5 and M6 | Audio, feedback, onboarding, reconnect and offline recovery | Three rounds, 30-minute device rehearsal and rollback within two minutes |

## M3 review gate

The first helper unlocks **Explore village** for solo testing. Up to fourteen players can join. The TV can return the team to the lobby. The server advances at 20 Hz and stops using steering after 250 ms of silence. Its 15 Hz position updates go to the TV. A lost connection can take longer to release a seat. Rejoining requires picking again. Full identity recovery remains in M7.

Clean installation, strict TypeScript, production build, standalone Oxlint, 17 Vitest tests and three Chrome Playwright tests passed. The TV chunk still triggers a size warning at 913 kB before compression. A [1080p production capture](journey/m3.md) with fourteen joysticks held recorded 55.8 FPS. A separate 30-second simulation averaged 59.97 FPS on the final build. The earlier run included a 28.6 FPS sample.

The two-player HDMI playtest was qualitative. [Physical disconnect recovery and sustained TV performance with larger groups](testing.md#m3-host-review) remain unconfirmed. M4 has not started and requires host approval.

## M2 approval

M1 remains approved at `e28bc4d`. The original build was saved separately. M2 passed clean installation, strict TypeScript, production build, standalone Oxlint, seven Vitest checks and both Playwright tests against development and preview. A [1080p preview sample](journey/m2.md) with eight helpers measured 59.7 FPS. The TV bundle still carries a size warning.

The M2.1 capacity change is separate from the eight-player checkpoint at `351ec71`. Eight Vitest checks passed. Chrome verified that the phone picker fits at 375 × 667 and that labels stay separate at each player count up to fourteen. See [captures and performance](journey/m2-1.md).

The host confirmed that two physical phones joined the lobby and selected characters on M2.1. In a follow-up HDMI TV playtest, three players connected without visible slowdown. The host reported no FPS measurements. The fourteen-player lineup has been [tested in Chrome](journey/m2-1.md) and still needs a [couch readability check](testing.md#m2-host-review). Disconnects release helpers when detected. Rejoining requires a new pick until M7. The host approved M2 including the fourteen-player lobby at `f5dbd08` and authorized M3.
