# Delivery backlog

Use the approved order. Budget the original M1–M7 work at 20 hours plus up to ten for contingency, balancing and polish. Protect the complete rescue loop at M4. Stop after each delivery until the host validates it and approves the next one.

| Increment | Hours | Depends on | Acceptance | Verification |
| --- | ---: | --- | --- | --- |
| **M1 Christmas on the TV — approved** | 3 | Approved design | Fullscreen snowy village, illuminated cottages, decorated trees, hero, sleigh and animated snow at 1080p, at least 30 FPS on TV | Build, unit and Chrome tests passed. Cast to TV and approved by project owner. [Capture and measurements](journey/m1.md). |
| **M2 Join the village — approved** | 2.5 | M1 | QR join, distinct identities, up to eight phones, graceful ninth rejection | Socket tests and Chrome QR scan with eight simulated controllers, ninth full screen and seat reuse passed. Physical join tested on M2.1. |
| **M2.1 Room for fourteen — approved** | — | M2 | Keep the original lineup through eight, support fourteen distinct helpers in two rows and let a fifteenth wait | Socket tests, Chrome picker, QR, count transitions, seat reuse and 1080p capture review. The host connected three players with the TV attached via HDMI and observed no rendering slowdown. |
| **M3 Move together — approved** | 3 | M2.1 | Authoritative joystick movement, solid scenery, safe stops after input loss | Movement, collisions, silence and recovery tests passed. Chrome exercised two and fourteen simultaneous touch controllers. The host reported acceptable performance with two players on an HDMI-connected TV. |
| **M4 Save Christmas — approved** | 4 | M3 | Timed collection, delivery, enemy, snowburst, win, loss and replay | Deterministic simulations, Chrome playthroughs and [host playthrough and follow-up checks](testing.md#m4-host-review) |
| **M5 Build Together — approved** | 2 | M4 | Timed barriers and lanterns on valid sites with consistent conflict handling | Host validated solo play. Automated checks covered a placement race, the full countdown with fourteen simulated builders and Chrome rescue. [Evidence](journey/m5.md) · [Host checklist](testing.md#m5-host-review) |
| **M6 Family Experiment — approved** | 1.5 | M4 | Secret Christmas Scavenger Hunt. Add a helper and enemy variant through reusable content and scenario data | Automated checks passed. The host manually validated M6 in single-player mode and approved it. [Evidence](journey/m6.md). |
| **M7 Gathering Release — approved** | 4 | M5 and M6 | Audio, feedback, onboarding, reconnect and offline recovery | Automated rehearsal passed. Host validated and approved single-player play. Physical group rehearsal and rollback timing remain unverified. |
| **M8 Desktop packaging and distribution — approved after local installation validation** | TBD | M7 | Standalone Electron installers for Intel and Apple Silicon Macs and Windows, with phone joining intact | Host verified local installation and concluded M8. Intel Mac automated checks passed; ARM Mac, Windows and remote release automation remain unverified. [Evidence](journey/m8.md). |

## M7 implementation and review

After M6 approval, the host selected Lantern waltz, bells and wood, Starlight and a familiar first round with rotated replay locations. The [journal](journey/m7.md) records the choices, captures and evidence. The release adds local TV music, ambience and feedback, local-only optional narration, wave titles, shared endings, phone guidance, seat recovery fixes and a lighter 3D mode.

Node 24 clean installation, production build, public content validation, standalone lint, 69 Vitest checks and all eleven production Chrome flows passed. The two new flows also passed in development. Chrome completed three consecutive solo wins, a team win and the hunt. Checks covered audio signal and mute, blocked external requests, reconnection, reduced motion and 1080p captures. The TV chunk still triggers a size warning at about 935 kB. The approved M6 fallback at `ffca7a7` launched into solo play in 2.6 seconds on loopback.

An M7 candidate kept fourteen simulated seats through five timed rounds in 31 minutes 44 seconds. At 1080p the first two rescues averaged 37.0 and 39.2 FPS alongside other browser tests, with frequent dips. The next three averaged 53.7, 55.7 and 54.3 FPS without another Chrome suite, with no samples below 30. The updated build passed the full production suite after presentation refinements. A separate production-clock test restored a carrier after 95 seconds and released the gift after a second absence of 120.13 seconds.

On the final build, light mode averaged 60.0 FPS across 31 Cookie Caper rescue readings with fourteen moving helpers. Codex reported GPT-6 and about 41 minutes elapsed including automated verification and writing. Reasoning effort, human time and credit consumption were unavailable. The four creative selections were separate from corrective prompts.

The host tested M7 in single-player mode, reported that it looked great and approved the milestone. The [physical gathering rehearsal](gathering.md), group play, sustained HDMI performance, audio balance, real Wi-Fi recovery and group rollback timing remain unverified. The host reported a hiss and HDMI audio routing to the laptop. The continuous synthesized wind was removed as a likely source of the hiss and the production build passed afterward. The host has not reported whether either audio issue is resolved. M8 implementation follows below; M7 approval is unchanged.

## M6 implementation and review

After the host approved M5 in single-player mode, M6 added a captain’s lobby selector, validated scenario data and a fictional [Secret Christmas Scavenger Hunt](game-design.md#m6--secret-christmas-scavenger-hunt). Cookie Caper introduces Waffles, Crumbot, Flour Puff, golden cookies, two defense variants and a two-wave rescue. Stable seat IDs preserve badges, ownership and recovery. The selected adventure stays fixed through play and replay.

A clean install, build, public content validation, lint and 63 Vitest checks passed. All nine production Chrome flows passed, including phone and TV reloads, late join, win and replay. The new hunt also passed against the development server. An external JSON revision changed both characters, art details, speed, guide and quota while an earlier preview stayed available. A fresh public session exposed only two stories. A review of project changes and build output found no rehearsal identifiers or family inputs. The saved M5 server and client launched a solo rescue.

Fourteen simulated players filled all sites. The [journal](journey/m6.md) records both 1080p performance samples and limitations. The isolated run averaged 43.9 FPS. Real phone recovery, couch readability, enjoyment and sustained HDMI performance still need host review. The [workflow](content.md) and [prompt](scavenger-prompt.md) use fictional examples. A private session shares the selected definition with connected devices. Keep it on a trusted network. Collection and preparation time are unestimated.

Codex reported GPT-6, about 20 minutes elapsed including checks and documentation, no further user prompts and no available effort, credit or allowance measurement. The host subsequently tested and approved M6 in single-player mode. The host then authorized M7.

## M5 approval

The host manually validated and approved M4 and authorized M5. The approved baseline is `a00f75f`. Its local backup served the M4 client and launched a two-player rescue on a separate port.

M5 gives every helper one replaceable defense, fourteen numbered choices and 60 seconds to collaborate. A preview reserves nothing. The first valid confirmation wins. After the solo follow-up, one active phone can launch a full rescue. At zero the board waits only if every phone is asleep. The rescue then receives the confirmed defenses, a fresh five minutes and the goal for that starting team.

Node 24 clean install, strict production build, standalone Oxlint and 38 Vitest checks passed. The tests cover placement races, stale or malformed intent, a locked board, atomic moves, route coverage, reversals and lantern speed. All seven Chrome flows passed in development and production, including a win with a barrier, phone recovery and replay. A short production Chrome run with fourteen simulated phones built all fourteen structures, switched automatically to a 42-gift rescue and averaged 58.4 FPS at 1080p over 31 rescue samples. The TV bundle still triggers the size warning at 927 kB before compression.

Codex reported GPT-6 with exact variant and effort unavailable. Elapsed implementation and automated verification took about 15 minutes including documentation. No credit or allowance measurement was available. See the [scorecard](journey/THE_STORY.md#my-scorecard).

The [solo follow-up](journey/m5.md#solo-rescue) passed a clean install, production build, 39 Vitest checks and all eight production Chrome flows, including a solo win and replay. One simulated phone built a barrier and started automatically after 60.02 seconds with three gifts and five minutes. A late join kept the solo target. The original M5 preview and server are saved locally in `dist-m5-before-solo/`.

On December 20, 2026, the host tested M5 in single-player mode, reported that it looked good, approved the milestone and authorized M6. Physical multiplayer testing and sustained HDMI performance remain unverified for M5.

## M4 approval

The host reported that new players need clearer instructions. This M4 refinement adds an illustrated guide, a skippable briefing, optional speech and contextual hints. M4 originally required 2–14 active helpers. The M5 follow-up allows solo rescue. Each team gets five minutes to deliver three presents per starter. The round accepts late joiners, drops gifts on departure, and offers replay or a return to the lobby. Solo exploration remains available. See the [journal](journey/m4.md) for verification and performance observations.

Node 24 clean install, strict production build, standalone Oxlint and 26 Vitest tests passed. All four Chrome tests passed against development and preview, including touch steering during a burst, a six-gift victory and replay. Two production Chrome runs exercised the five-minute timeout and automatic return with fourteen simulated controllers. The isolated run averaged 54.3 FPS at 1080p, with a minimum of 44.6. The earlier run overlapped other tests and had 14 samples below 30 FPS. The TV chunk still triggers a size warning at 919 kB before compression.

The onboarding refinement passed 26 Vitest tests and all five Chrome tests against development and production. Browser tests covered the guide, briefing navigation, skip, cancellation, timer start and unavailable-speech fallback. At that point the [physical playthrough](testing.md#m4-host-review), couch readability, balance for inexperienced players and sustained target-TV performance were pending.

The phone Help extension passed a clean build, 28 Vitest tests and six production Chrome tests. Two simulated phones checked independent and simultaneous sleep. Socket tests covered pass-through, ignored steering and actions, a sleeping carrier and safe wake placement. The host still needs to check Help on real phones.

The two-player host playtest praised the village’s charm and found that reaching for the Mac, hunting for the score and looking down at fixed phone controls interrupted play. Phone lock also removed a helper, and the previous rescue held interest for about 30 seconds. The couch refinement adds phone captain controls, seat recovery, floating controls, visible cargo, a sleigh placard and three waves. Clean build, 30 Vitest checks and seven production Chrome tests passed. A short isolated 14-controller rescue averaged 53.9 FPS at 1080p on the development Mac. The host confirmed gameplay in a family playtest. The follow-up playtest surfaced a clipped TV results card and an offset fixed joystick after switching modes. Both appeared in browser regression tests and were fixed. The planter and its collision footprint were removed from rescue in response to playtest feedback. The [host review](testing.md#m4-host-review) covers real phone recovery, TV performance and pacing for future sessions.

## Future work

Revisit more distinct scenarios, richer cooperative roles and additional enemy behavior after the next family playtest. Keep building mechanics in M5, personalized scenarios in M6, and longer recovery and device rehearsals in M7.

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


## M8 implementation and review

The host authorized M8 after approving M7, selected the lantern-lit tree icon and approved unsigned previews while deferring signing/public launch. Electron Builder packages the Vite renderer/assets and an esbuild server bundle with Electron's runtime. The desktop starts/stops the session, selects a free port, offers adapter selection, connection help and fullscreen, and restricts renderer privileges. Browser hosting commands remain unchanged. [Installation, release and manual checks](desktop.md) · [Journal](journey/m8.md).

Local Intel Mac DMG creation, archive inventory, ad-hoc bundle verification and DMG checksum verification passed. The packaged app decoded its LAN QR, connected two simulated phones, started a rescue, moved both helpers, entered fullscreen, restarted and released the server port after quitting. External web requests were restricted; physical WAN-disconnected Wi-Fi gameplay remains pending. 71 Vitest checks and all eleven browser flows passed against both production and development. Packaged multiplayer checks are recorded in the journal. Workflow YAML parses and defines three native builds, smoke checks and a version-tag-driven draft prerelease; no remote Actions run or release upload has occurred.

Apple Silicon and Windows are configured, not locally built or tested. Clean-machine installation, real phones, firewall denial/recovery, TV/HDMI, signing and notarization remain unverified. Packaging-tool audit advisories remain documented; runtime dependency audit reports zero. The host subsequently reported that the local installation was verified and requested that M8 be concluded, committed and pushed to remote main. M8 is approved on that basis; the report does not establish clean-machine installation, other-platform validation or the remaining physical checks. Signing and public launch remain deferred. Stop here; no next milestone is authorized.

The first v0.8.0 distribution run exposed a Windows cross-drive scenario-path failure. The follow-up accepts valid external files on another drive and retains the inside-project restriction. Version 0.8.1 is reserved for corrected distribution; consult the [M8 journal](journey/m8.md#distribution-build-follow-up) and Actions run for current platform evidence.

## 0.9 About and contributions — implementation, host review pending

The host requested an in-game About experience, credits, licensing, an origin story and contribution guidance before the next family release. The lobby contains a four-page Holly scrapbook and offline license/notices, with explicit repository links. Clean installation, build, 71 unit tests, existing browser flows, corrected About browser test and desktop notices/multiplayer smoke passed. Host validation and physical TV readability are pending; 0.9.2 CI built all three installers and published a prerelease; see [journey](journey/v0-9.md).

The 0.9.2 packaging dependency follow-up pins Electron Builder 27.0.0-alpha.18 and overrides node-gyp’s tar to version 8. A clean install and audit report zero vulnerabilities with no prior deprecation or pending-script warnings. Local Intel installer and packaged smoke passed. Builder 27 is prerelease software and the override crosses a major version; 0.9.2 CI built all three installers; Windows and Apple Silicon passed packaged smoke tests, while Intel CI checked package contents. Physical platform validation remains pending.
