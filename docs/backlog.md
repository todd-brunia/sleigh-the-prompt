# Delivery backlog

## Phase 2 roadmap

**December 21, 2026 · Roadmap and architecture approved.** The host authorized M9 and selected the story, villain, ending and map. [M9 implementation](#m9-implementation-and-review) was approved by the host on December 21. The host selected the M10 games and authorized implementation. The host confirmed [M10](#m10-implementation-and-review) complete and approved the private creative direction and M11 implementation. The host confirmed [M11](#m11-implementation-and-review) complete, deferred M12 for Christmas and authorized [M13](#m13-release-candidate). See [design and creative options](game-design.md#phase-2--the-great-christmas-quest), [technical plan](architecture.md#phase-2-quest-proposal) and [planning evidence](journey/phase-2-plan.md).

Protect the installed M8 game and [v0.9.2 prerelease](desktop.md#release-automation). Keep the installers, tags and matching builds intact. Develop in a separate clean worktree without local inputs. Save a matched server and client at each approved stop. One fresh session per authorized milestone. Record results, stop for human validation and wait for explicit approval before the next session. Roadmap agreement does not authorize all five builds.

| Priority and delivery | Requires approval of | Estimated hours | Complete stopping point |
| --- | --- | ---: | --- |
| Mandatory M9 · The Quest | Plan, first creative choices and M9 start | 3–5 | Short fictional trip with a real ending |
| Mandatory M10 · Family Challenges | M9 and game selection | 2–4 | Full mixed-age route using fictional cards |
| Mandatory M11 · The Personalized Adventure | M10 and private story review | 2–4 | Personalized route ready for private rehearsal |
| Deferred M12 · Quest Expansion | M11 and spare time before freeze | 1–3 | Alternate stops for a second trip |
| Mandatory M13 · Christmas Adventure Release | Latest approved playable route, normally M11, or M12 if chosen | 1–2 | Rehearsed gathering build, rollback and separate public package checks |

These are Codex planning ranges for implementation, automated verification and notes, assuming reuse of the village and simple phone actions. **8–15 hours** through the personalized release without M12, **9–18** with it. Exclude planning, human choices, private authoring, host validation, waiting and remote builds. Allow a separate 10–20 minute host check after M9 and at least one full trip per later milestone. Reserve 45–60 minutes for final group rehearsal and rollback. These are proposed allowances, not observations.

**Christmas cutoff.** Target M9 first on Dec 21, M10 on Dec 22 and M11 by Dec 23 if approvals allow. Reserve the last day before the gathering for M13 and fixes. Move the freeze earlier if needed. Cut M12 first, then extra art, optional dialogue and replay variants. If time runs out, ask the host to select M10 or M9 for a reduced M13, explicitly recording the missing personalization or shorter trip. If no candidate clears rehearsal, use the existing desktop. Never trade away the ending, privacy review, recovery or rehearsal.

### M9 · The Quest

- **Must** add captain selection, shared winding map, introductions, fair single/pair draws, group play, inventory, results and a short interactive finale. Keep construction adjacent to rescue. No private files needed.
- **Accept** when one phone and fourteen simulated seats can each travel from lobby through building, rescue and the office to celebration, replay and exit. Verify structures affect rescue. Test both victory and timeout beyond the old lobby-return deadline. Skip or miss every task and still finish. A clue must change a final decision. A duplicate event must never duplicate a reward.
- **Check** seeded draws across repeated turns for distinct partners and an invitation spread of at most one in a stable group. Exercise pass, Help, late join, sleep, replacement, captain loss, TV reload, last-seat reset, stale input and forbidden commands. Regression-test both public adventures and exploration. Host follows the map and finishes from the couch without the keyboard.

### M10 · Family Challenges

- **Must** add consult-the-room trivia, one communication or reasoning game and one sport. Use fictional questions and typed data. **Desirable** extras include more cards and a second difficulty setting.
- **Accept** when a randomly chosen player can ask a non-player for advice and submit from their phone. Prove another seat cannot answer for them. Exercise missing expert, wrong answer, pass, pair swap, solo assistance and slow input. Each game teaches one action, produces a useful clue or bonus and advances after failure.
- **Check** complete solo, pair and fourteen-seat runs with rotating roles. Inspect the smallest supported phone layout and TV instructions. Host times a representative run from departure through celebration against 15–25 minutes, notes downtime and verifies someone without a phone can change an answer. Adjust pacing before adding games.

### M11 · The Personalized Adventure

- **Must** connect an original comic threat to the opening, several stops and a cooperative deduction. Add externally validated slots and trivia cards. **Desirable** extras include custom silhouettes, alternate punchlines and an extra callback for each contributor.
- **Accept** when a private adult review confirms recognizable contributions across the trip, each approved contributor gets an introduction and payoff, and the finale uses an artifact, a clue, room knowledge and a practiced action. A no-bonus team can still solve it. Record only the review outcome publicly.
- **Check** with synthetic fixtures that adding a card and filling an empty slot require only data, missing slots fall back, malformed files fail safely and a second preview leaves the first playable. Verify no answer key before reveal, no private pack in default launches or public artifacts, and no original submissions in the checkout used to build. Host reviews permission, accuracy, tone, timing and the ending privately.

### M12 · Quest Expansion

**Deferred by the host.** I chose to save the remaining time for reliable play and rehearsal. M13 depends directly on M11. No expansion work started.

- **Optional** after a timed M11 run. Pick one sport variant and one non-sport variant from the host's shortlist, for example hockey and an object mystery. Swap them into the same route positions. Add shuffled cards or an alternate final deduction only if time remains.
- **Accept** when two runs can differ without losing a required clue, balanced invitations or a guided ending. Verify each replacement alone and together, then replay the fixed M11 route. Host confirms variety without exceeding 25 minutes. Drop any unproven variant before freeze.

### M13 · Christmas Adventure Release

- **Player experience** open into the quest lobby and offer only the quest on the TV and controllers. Keep the earlier adventures available through the preserved fallback release. The public quest uses fictional content. The private gathering launch uses the approved M11 material.

- **Must** freeze the chosen route and private data revision, tune pacing, check the release inventory and rehearse on the actual host. Keep a private local launch procedure separate from any public installer. No release upload or tag without explicit authorization.
- **Accept** after a clean public build, package inventory and smoke test on the gathering platform, plus an adult-reviewed private launch if selected. Verify a fresh public session has only fictional choices. Check Git changes, build output, archives, notices, captures, logs and release attachments for leakage. Retain a tested version and local launch instructions for each fallback.
- **Host gate** adapt the [gathering checklist](gathering.md) to a full quest and at least 30 minutes of device play. Check QR with two or more physical phones, captain transfer, lock/resume, Wi-Fi recovery, play without WAN, readable muted instructions, HDMI audio and sustained ≥30 FPS at 1080p. Record player count, duration, completion and enjoyment. Time a switch to the preserved desktop and a fresh QR through playable movement in under two minutes. Report untested platforms separately. A shorter M9 fallback requires explicit host acceptance of its duration.

### Evidence and risks at every stop

Run Node 24 clean install, build, Vitest and production Playwright. Inspect fictional TV and phone captures. Add package checks when desktop output changes. Record actual model, effort, elapsed work, observed usage, corrections, human input and remaining checks in the [scorecard](journey/THE_STORY.md#my-scorecard). Keep approval separate.

| Risk | Early test or response |
| --- | --- |
| Rescue reset erases progress, or stale controls advance twice | Exercise both outcomes, deadline races and reconnects before adding any new game. |
| Long waits at fourteen, slow phones or a missing expert | Rotate several short turns, coach from the couch, offer generous timing and pass. Measure inactive time. |
| Village rendering, map labels or audio compete with conversation | Keep one camera and lightweight overlays. Test light graphics, muted cues and HDMI routing. |
| Private files appear in development serving or packaged output | Use a clean isolated tree and synthetic test data. Inspect actual bundles. Stop distribution on any match. |
| Calendar, Codex allowance or packaging tool changes consume rehearsal time | Check remaining time at each approval. Keep the frozen desktop available. Defer new platform work and optional content. |

## M13 release candidate

I froze the nine-stop route and selected the extended private revision outside Git. I authorized and published the [0.10.0 unsigned preview](https://github.com/todd-brunia/sleigh-the-prompt/releases/tag/v0.10.0) after the [three-platform workflow](https://github.com/todd-brunia/sleigh-the-prompt/actions/runs/50963982526) passed. All 19 production browser flows passed together on Apple Silicon. Windows and Apple Silicon passed packaged checks. All three installer hashes matched. My [physical rehearsal](gathering.md) and final play approval remain open. [Journal and verification](journey/m13.md)

- **Delivered** One quest lobby, host-only pack selection, clearer coaching and skip guidance, small-phone spacing, Intel Mac package and independent fallback. No new mechanics.
- **Checked** Clean Node 24 build, 90 unit and integration checks, 19 distinct browser flows across runs, 14-seat timeout and replay, external and fictional sessions, two packaged Intel smoke tests, archive inventory, notices, history and private markers. Tested the previous desktop from a copy. No private pack in the installer.
- **Open** Time the real group and fallback switch, review private material and enjoyment, verify physical sleep, LAN without WAN, HDMI audio and sustained 1080p performance. Check disk space. Unsigned previews, development audit findings and the TV bundle size warning remain. See [desktop procedure](desktop.md).

## M11 implementation and review

I approved the story treatment separately and asked for the work on main. I kept the private review material outside the repository. [Journal](journey/m11.md) · [Host checklist](testing.md#m11-host-review)

- **Implemented** nine stops with a separate Cookie Caper round, a witness and ribbon stamp, external cards and portraits, a guided ending and a fictional default. Missing slots stay playable. Review the private pack separately.
- **Automation** Node 24.18.0, npm ci, build, 90 Vitest checks, production Chrome, simultaneous loopback previews and the unpacked Intel Mac smoke. The private preview reached celebration with fourteen simulated seats. See the journal for timing, retries and scope.
- **Isolation** Built from clean copies without host originals. Reviewed Git history for local inputs, tracked and staged paths, browser and desktop bundles and ASAR inventory. No private marker matches. Preserved the M10 source and client build from `0d1657b`. No installation, upload, new tag or installer.
- **Host update** I confirmed M11 complete. A separate physical review report was not supplied. Physical phones, sustained TV performance, Wi-Fi, HDMI, Apple Silicon and Windows remain unverified. The TV bundle still triggers Vite’s size warning at about 949 kB before compression. M12 deferred.

## M10 implementation and review

I selected **Ask the Room, Workshop and Snowfield batting** for knowledge, communication and timing. The seven-stop trip uses fictional cards. The captain can also start the original four-stop quest. [Journal and captures](journey/m10.md) · [Host validation](testing.md#m10-host-review)

| Check | Evidence on December 21, 2026 |
| --- | --- |
| Build and mechanics | Node 24.18.0, npm ci, strict build, two public scenarios, desktop bundle and 88 Vitest checks passed. Six cards validate as data. Tests cover invalid cards, unauthorized and duplicate submissions, hint and reveal, passes, incorrect answers, role swaps, replacement, practice, assistance, deadline races, preview, skipping and a guided finish. Every group size from one to fourteen reached dispatch with every new turn timed out and an invitation gap of at most one. |
| Touch and TV | All 17 production Chrome flows passed. Solo and pair runs used 320 × 568 phones, skipped the village timers, tried changed answers, role cues, help, practice, preview, celebration, replay and exit. Existing checks covered M9, exploration, standalone adventures, Help, recovery, captain transfer and reset. Reviewed fictional 1080p and phone captures. |
| Fourteen seats | A real 42-gift rescue timed out after 300.26 seconds. After 21.5 more seconds and TV reload the group played all challenges, voted, celebrated, replayed and exited. All fourteen had featured jobs before dispatch. Light graphics with concurrent tests averaged 50.9 FPS over 30 moving samples, low 6.9 with three below 30. Isolated repeat averaged 60.0, low 59.9. These brief samples cannot establish sustained TV performance. |
| Privacy and desktop | Code on local main at my request. Clean separate build tree without local inputs. Checked Git history for the ignored input path, staged paths, production inventory, browser bundles and ASAR. The unpacked Intel Mac smoke passed QR, two phones, trivia reveal, rescue, movement, fullscreen, shutdown and restart after a test listener cleanup fix. No installer, installation, tag or upload. M9 rollback built from `b52bf49` and passed both original Chrome quest tests. The TV chunk still triggers Vite’s size warning at 948 kB before compression. |
| Session | GPT-6, 3:47:45 elapsed including a long gap. Active time, effort, human time and usage unavailable. No gameplay corrections requested. [Scorecard](journey/THE_STORY.md#my-scorecard). |

**Update.** I confirmed M10 complete and authorized M11. I did not supply a separate physical test report. I still need to time departure through celebration against 15–25 minutes, measure downtime, try non-player advice and judge fun and accessibility. Real devices, Wi-Fi recovery, HDMI, couch readability and sustained performance remain open. Small screens can scroll. Apple Silicon and Windows were not exercised for M10. No private pack or M11 work. Stop here for host review.

## M9 implementation and review

I chose The One-Gift Mix-Up, Inspector Ditto, one clever order and the live village lantern trail. I can start the short route from the captain’s phone, keep my defenses into rescue, use the shared clues at dispatch, celebrate and replay. [Journal and captures](journey/m9.md) · [Manual validation](testing.md#m9-host-review).

| Check | Evidence on December 21 |
| --- | --- |
| Clean install and build | Node 24.18.0, npm ci, strict production build, both public definitions and desktop bundle passed. Vite still warns about the TV chunk at about 947 kB before compression. |
| Rules and recovery | 79 Vitest checks passed. Seeded teams of 1–14 held the invitation gap to one, with distinct partners and fresh equally fair pairs. Tests covered passes, sleep, replacement, late join, released votes, old sockets, last seat, forbidden TV commands, stale turns and deadline priority. Existing tests check patrol reversals and slowdowns. |
| Browser | All 15 production Chrome flows passed. A solo win survived 21 seconds and TV reload, carrying a barrier into rescue and eliminating two orders. Touch play covered two trips, wrong orders, passes, no bonuses, guided completion, QR, Help and reduced motion. Two phones switched captains, checked different addresses and voted. Both standalone adventures and exploration passed. |
| Fourteen seats | Fourteen simulated builders carried all fourteen defenses into a 42-gift rescue. A real timeout stayed on the map after 21.5 seconds and TV reload. The group checked the label, cast fourteen votes, finished, replayed and exited. Isolated normal graphics averaged 51.1 FPS, light mode 60.0. The normal graphics sample with concurrent tests dipped to 8.6. See the journal for conditions. |
| Privacy and desktop | Clean separate worktree, fictional fixtures, no tracked history under the local input directory, no staged changes. Inspected build files and ASAR inventory. Unpacked Intel Mac smoke passed including QR, quest launch and exit, ordinary rescue, fullscreen and restart. No new installer, tag, upload or installation. v0.9.2 still points to `cec8468`. |

**Session.** GPT-6, 20 min 17 s after four creative decisions. No corrective prompts. Model variant, effort, usage, credit consumption and human time unknown. [Scorecard](journey/THE_STORY.md#my-scorecard).

**Host approved M9 on December 21, 2026.** The host reported a stuck character and a TV reset that failed during the quest. The corrected reset ends the round, clears every seat and returns controllers to character selection after confirmation. A production Chrome check covered cancel, confirm and reclaiming the same character after reload. The host approved after the correction. No separate physical retest results were reported. This is a short route with three initial featured invitations, one fixed puzzle and an in-memory session. Actual phone Wi-Fi and lock recovery, sustained TV performance, HDMI audio, couch readability, pacing, enjoyment and rollback timing are open. Apple Silicon and Windows were not tested for M9. M10 began in a fresh session after M9 approval and game selection.

## Phase 1 delivery record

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

## Original packaging brief (historical)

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

Apple Silicon and Windows are configured, not locally built or tested. Clean-machine installation, real phones, firewall denial/recovery, TV/HDMI, signing and notarization remain unverified. Packaging-tool audit advisories remain documented; runtime dependency audit reports zero. The host subsequently reported that the local installation was verified and requested that M8 be concluded, committed and pushed to remote main. M8 is approved on that basis; the report does not establish clean-machine installation, other-platform validation or the remaining physical checks. Signing and public launch remain deferred. That approval covered M8 only.

The first v0.8.0 distribution run exposed a Windows cross-drive scenario-path failure. The follow-up accepts valid external files on another drive and retains the inside-project restriction. Version 0.8.1 is reserved for corrected distribution; consult the [M8 journal](journey/m8.md#distribution-build-follow-up) and Actions run for current platform evidence.

## 0.9 About and contributions — implementation, host review pending

The host requested an in-game About experience, credits, licensing, an origin story and contribution guidance before the next family release. The lobby contains a four-page Holly scrapbook and offline license/notices, with explicit repository links. Clean installation, build, 71 unit tests, existing browser flows, corrected About browser test and desktop notices/multiplayer smoke passed. Host validation and physical TV readability are pending; 0.9.2 CI built all three installers and published a prerelease; see [journey](journey/v0-9.md).

The 0.9.2 packaging dependency follow-up pins Electron Builder 27.0.0-alpha.18 and overrides node-gyp’s tar to version 8. A clean install and audit report zero vulnerabilities with no prior deprecation or pending-script warnings. Local Intel installer and packaged smoke passed. Builder 27 is prerelease software and the override crosses a major version; 0.9.2 CI built all three installers; Windows and Apple Silicon passed packaged smoke tests, while Intel CI checked package contents. Physical platform validation remains pending.

## 0.10.1 · Dependency and verification patch

I requested a fix for the packaging audit and a pre-push verification command. The plist override now selects a fixed release. The [local checks](journey/patch-0101.md) passed with zero audit findings, 90 Vitest checks, 19 production browser flows and two Intel Mac desktop tests. I kept game behavior and the private pack unchanged. Physical rehearsal remains open.

The [0.10.1 preview](https://github.com/todd-brunia/sleigh-the-prompt/releases/tag/v0.10.1) shipped after successful builds and checksum verification on all three targets.

## 0.10.2 · Rotate trivia topics

I chose to keep the existing number of questions per trip when more suggestions arrived. The [patch](journey/patch-0102.md) adds an optional limit for external packs. The extended deck stays private. I verified the cycle across two trips with fourteen simulated seats. My review of the new questions and physical group rehearsal remain open.

## 0.11.0 · First trip refresh

I chose to include the late topics on the first trip and keep every earlier topic in rotation. I checked all five new questions and coverage over two draws with the production pack loader. The [release notes](journey/minor-0110.md) cover local verification. Question review, physical rehearsal and publication approval remain open.

The 0.11.0 prerelease was published after all three platform build jobs passed and the downloaded installer checksums matched. Host question review and physical rehearsal remain pending.
