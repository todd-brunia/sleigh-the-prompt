# Architecture and decision records

The village supports untimed exploration and a timed rescue on the same server. Add or supersede a numbered decision when a consequential tradeoff changes.

| ADR | Decision | Reason and consequence |
| --- | --- | --- |
| 01 | Wired MacBook TV at / and phone browsers at /controller | One shared view avoids separate world rendering on phones. Home Wi-Fi must permit peer connections. |
| 02 | One authoritative Node process, one in-memory session | During play the server advances pure mechanics at 20 Hz. Clients submit intent. Restarting loses the session. |
| 03 | React Three Fiber, perspective camera and procedural geometry | M1 uses a fixed three-quarter presentation, instanced shapes, a single snow point cloud, soft contact planes and additive glow. Capping pixel ratio at one limits fill cost on Retina. Skip Drei until a helper earns its dependency. |
| 04 | Socket.IO position snapshots at 15 Hz | Interpolate on the TV. Start with complete snapshots for simplicity. Test latency on real devices before optimizing. |
| 05 | Horizontal circle and rectangle collisions | Planar play keeps mechanics testable. Defer Rapier until a mechanic requires richer physics. |
| 06 | One strict TypeScript npm package | Node 24 runs the server TypeScript directly. Vite middleware in development and sirv in preview share one HTTP port with Socket.IO. No cloud infrastructure yet. |
| 07 | Typed content and small behavior functions | Reuse behaviors for variants. Introduce abstractions only after repeated examples. No runtime model calls. |
| 08 | Stable local build and separate experiments | Keep a verified build running while an adult edits and tests family ideas separately. Switch between rounds and retain the previous version for rollback. |
| 09 | One lobby seat per connected socket | Opening a picker or TV costs no seat. The server validates each helper claim in arrival order and broadcasts the roster only on changes. Leaving or disconnecting releases the seat. Identity recovery waits for M7. |
| 10 | Split the TV and controller at the browser entry point | A dynamic import keeps the Three.js scene and QR generator off phones. The server provides the advertised controller URL so a TV opened on loopback can still invite LAN devices. |
| 11 | Fourteen named lobby seats with two rows above eight | The same typed list determines picker options and server capacity. A staggered second row keeps the original badge size and leaves smaller groups in their original positions. This arrangement applies only in the lobby. |
| 12 | TV starts untimed exploration with 1–14 players | Preserve the approved lobby composition until the host starts. Phones may join mid-session. One remaining helper can keep moving. Returning to the lobby or losing the last player ends exploration. The TV role is self-declared on the trusted LAN. |
| 13 | Short-lived direction input | A held pointer sends normalized direction and strength every 50 ms. The server binds it to the socket, rejects malformed values, caps magnitude and expires it after 250 ms by server time. A zero stops immediately on receipt. Disconnect removes the player. |
| 14 | Shared square geometry and a higher play camera | The game defines world-space obstacle footprints. The TV builds the playable village around them and eases toward complete position updates. No client sends coordinates or advances collisions. |
| 15 | A separate rescue alongside practice | The display can start with at least two claimed seats. Freeze the target, patrol count and initial supply then. Late arrivals can help without increasing the goal. Replay starts a fresh round with current seats. |
| 16 | Server time for deadlines, fixed steps for movement | Server monotonic time controls the five-minute limit, ability timers and 20-second result. A delayed tick cannot add time or move a helper through scenery. The deadline takes priority over a simultaneous delivery. |
| 17 | Predictable routes and automatic interactions | A handful of clear paths and gift sites suffice for this square. Snowbursts resolve before contact, then helpers interact in join order. A hit prevents immediate pickup by the same helper. Each delivery replenishes the supply until victory. |
| 18 | Reliable mission updates and expendable TV frames | Broadcast the scoreboard, statuses and roster when their values change. Include moving rescue objects only with the TV position snapshots. A new display can reconstruct the active game without restarting it. |
| 19 | Server-timed preparation between briefing and rescue | Supersedes direct rescue and replay in ADR 15. The server locks the board at 60 seconds, starts with at least two active seats and computes target and patrols at launch. A captain or TV can finish early. |
| 20 | One confirmed site and one advisory preview per seat | The server serializes confirmations in arrival order. Invalid moves keep the old site. Static defenses change patrol movement and leave helper navigation intact. |
| 21 | A single active helper can start, finish building, restart and replay | Supersedes the two-player minimum in ADRs 15 and 19. Use the existing starter count for all 1–14 players. No solo flag or separate room is needed, so a friend can join an ongoing rescue. |
| 22 | One validated scenario per lobby | Keep seat IDs and symbols fixed. Resolve costumes, briefing and tuning from the selected data. Reuse the simulation, sites and controller intents. |
| 23 | Load a private adventure only at preview startup | The host explicitly supplies an external JSON file. Public builds and normal launches have no private inputs. A separate process lets an adult compare revisions and keep a known-good round running. |
| 24 | One opt-in TV mix with local synthesis | The TV compares reliable snapshots for action cues. Phones send the same intents as before. Music and effects add no network requests. Only locally advertised English speech voices can read a briefing. |
| 25 | Rotate approved pickup sites on replay | The server advances an index after a result and resets it at the lobby. The pure scenario transformation leaves the authored data, quotas and difficulty intact. |
| 26 | Optional lower-resolution rendering | The TV query flag `light` uses a pixel ratio of 0.75 and disables antialiasing on the scene. Labels, QR and controls retain CSS resolution. No changes to simulation frequency. |

## Module map

`src/client/main.tsx` selects the TV at `/` or the picker at `/controller`. Both use `src/client/network` and the wire contract in `src/shared`. The seat names and symbols in `src/game/content` are the allowlist. Only `src/server` owns the in-memory roster. The socket that claims a name receives confirmation and every connected client receives the ordered list. The quiet lobby needs no simulation tick.

`src/client/display` presents the QR, badges, fullscreen controls and optional performance readout. `src/client/rendering` owns the models, fixed camera, idle motion and snow. The lineup is visual staging. For five or more players the scenery sits farther back to clear the helpers. The seeded scenery and capped pixel ratio remain intact.

In both modes, `src/game/content/square.ts` supplies the rails, circles and rectangles. `src/game/mechanics/movement.ts` limits speed to five world units per second and resolves contact with scenery and other helpers in stable join order. A 50 ms step travels at most 0.25 units, less than the helper radius of 0.6. Movement slides along surfaces when clear. Blocked helpers do not push others.

The TV receives position snapshots in a ref. It smooths movement and turns each frame, projects badges above the helpers and animates boots and mittens in the existing instance batch. It never extrapolates beyond the latest target. Phones receive roster and mission changes and send steering while held. Missed steering updates are expendable. Release is sent reliably when connected, with the server timeout as a fallback.

## M4 onboarding

The server publishes the briefing page and the captain seat. It accepts phone commands only from the currently active captain. The next available seat takes over when the captain is absent, and a returning captain can keep playing without interrupting the new captain. The M5 solo follow-up allows rescue and replay with one active phone. The TV projects the server’s briefing and retains local controls and the optional narration button. Starting the round starts the clock.

`src/game/content/scenario.ts` holds the guide, character dialogue and contextual TV and phone hints. It uses the existing rescue constants for the goal and duration. The display offers opt-in browser speech synthesis, cancels speech on navigation or dismissal, and always shows the current words. Speech availability and voices depend on the browser and operating system. It is presentation only and does not affect the simulation.

The phone sends a boolean Help request. The server associates it with the socket’s seat and broadcasts sleeping names in the reliable lobby snapshot. Entering or leaving Help clears steering and queued bursts. Only awake positions participate in collision, spawn and rescue checks. The full position list still drives TV rendering. Waking in an occupied spot uses the existing safe spawn search. Leaving, results and mode resets clear sleep. The phone renders the server-confirmed state and remounts its joystick on resume, requiring a new pointer press.

## M4 couch play

This refinement supersedes the controller ownership and recovery decisions in ADRs 09, 12, 13 and 15. A capable phone keeps an opaque resume token in that tab’s session storage. The server ties the seat to the current socket and replaces the old socket on resume. Losing ordinary steering stops motion after 250 ms. A browser visibility message, socket disconnect or 3.5 seconds without a foreground pulse sleeps the helper. A reservation expires after about two minutes of absence. Returning keeps current cargo and wakes on a clear spot when necessary. Intentional Help remains open on return. Server restarts clear the in-memory session. Older clients without recovery support still release their seats immediately.

The floating stick shares the fixed stick’s capture and release behavior. In floating mode, a second pointer can tap the Snowburst area without releasing movement. The phone can request a screen wake lock when supported. Wake lock is optional and some browsers require a secure origin.

## Rescue data flow

`src/game/content/rescue.ts` defines tuning, gift sites and patrol routes in world units and milliseconds. `src/game/mechanics/rescue.ts` takes the previous round, current positions, a set of burst requests and the server time. It returns the next round without reading a clock or using transport or rendering APIs. The host may end the session early. If the last player leaves, the server clears the square. Otherwise departure removes steering and pending actions and returns any carried gift to the last known position.

`src/server/lobby.ts` handles session transitions and deduplicates bursts per socket-bound helper per tick. `src/server/mission.ts` projects the round into the shared wire types. The reliable lobby snapshot carries team progress, whole seconds, result and helper status. The TV additionally gets positions, loose gifts, enemies and active rings at 15 Hz. The scene uses refs and a shared set of instanced meshes for the floating gifts. A fixed 3D anchor projects the score and wave at the sleigh. The screen-space text stays sharp and adds no graphics draw calls. Cargo uses one batch per carrier and ice uses one shared batch. Scoreboard changes alone leave the 3D scene intact. Phones render controls and send intent.

## M5 construction

`src/game/content/building.ts` defines the countdown, tool labels, effect parameters and numbered rows in world units. Guide copy lives in `scenario.ts`. Site tests check route coverage, capacity, scenery, gift clearance and enemy starts. Keep the phone rows in TV order when adjusting coordinates.

The reliable lobby update carries the preparation ID, whole seconds, confirmed work and visible previews. A phone sends only that ID, an action, site number and tool. The server derives the owner from the active socket. The pure building function checks the current plan, deadline, configured site, tool, matching preview and occupancy before swapping a structure. Sleeping seats keep their structures and hide their drafts. Departure clears both during preparation. Motion and bursts are ignored until rescue. A board at zero waits only while every reserved seat is inactive. The first active phone starts the rescue.

Launch transfers confirmed placements into the round. Enemy steps check the proposed point against a 1.05-unit barrier radius and reverse toward the previous waypoint when blocked. Lanterns check the current point before stepping. The TV batches procedural parts with the existing shape builder and projects build labels from the fixed camera. Placement changes rebuild this small batch. Clock and score changes alone leave the models intact.

## M6 scenarios

`src/game/content/schema.ts` defines a strict Zod schema and infers the TypeScript type. Build checks both public scenarios. Only server and authoring tools run validation. `src/server/content.ts` validates the catalog before listening and reads at most one optional external JSON file on production preview. The CLI resolves symlinks and restricts the file to a regular JSON file outside the project. Keep the host on a trusted network. All clients can see the available IDs and titles and receive the selected definition.

Only an active phone captain can send a successful `selectScenario` in the idle lobby. Unknown IDs and out-of-phase requests have no effect. The server emits a reliable `scenario` event at connection and on change, ahead of the corresponding lobby snapshot. Normal lobby updates carry only the ID, and movement frames carry no content definitions. A recovered seat still uses its original key. Releasing the last seat restores the first public scenario.

`startRound` retains the chosen rules. The target is the number of starters times the wave count. Enemies, structures, power and wave sites use those rules throughout. The browser derives a cast and guide once per selection in `src/client/adventure.ts`. Models bake optional accents into existing instanced shapes. Reuse the [authoring workflow](content.md) for variants.

## M7 gathering

`src/server/mission.ts` adds counts of loose items, frozen items and stunned enemies. The TV derives changes from the reliable lobby stream. Joining a session in progress establishes the baseline without replaying earlier sounds. Simultaneous identical cues merge. A delivery that finishes a wave or round gets the corresponding musical phrase. Effects are best effort and never drive the game. The music scheduler uses the Web Audio clock. A gain control softens it for dialogue and results. Hiding the TV or muting closes the context and clears its timer. Read-aloud remains separately controlled. The presentation uses CSS for the new effects and honors reduced motion without adding 3D draw calls.

A replaced socket loses control and receives a seat-ended event so its tab can return to the picker. Repeated absence does not renew a reservation. Reconnection and foreground pulses check expiry even between cleanup ticks. The phone keeps its stick choice in tab storage when available. A return online prompts a connection attempt. A resize or offline event cancels the current drag. The trusted local server and Wi-Fi are still required. Server restart intentionally starts a new lobby. See the [rehearsal and rollback procedure](gathering.md).

## M8 packaging plan

After M7, package the existing local server, renderer and assets in an Electron desktop app. Start the server automatically, wait for it to be ready before opening the TV, advertise the reachable LAN controller URL and stop the server on quit. Keep phone access through the QR and preserve the browser development and preview commands.

Plan for a restricted renderer with context isolation, sandboxing and no Node access. Review navigation, local network exposure, host permissions and any privileged communication. Keep signing credentials in protected release jobs. Use GitHub Actions to build installers for macOS Intel, macOS Apple Silicon and Windows, plan code signing and macOS notarization, and verify the packages before GitHub Release publication. Keep personalized content out of build artifacts. These are future design goals. No desktop dependencies or release jobs are part of M4.

## M8 desktop composition (ADR 27)

Electron Builder 26 packages the Vite output and an esbuild CommonJS bundle. Electron's embedded Node runs `src/server/desktop.ts` in the main process; it owns the same authoritative Socket.IO session without changing mechanics. `desktop/main.ts` owns windows and menus only. There is no child server process to orphan and no external Node runtime. Startup binds an OS-assigned IPv4 port before calculating the QR address, then attaches the session before loading the TV. Quitting closes Socket.IO/HTTP, clears the existing simulation intervals and exits, with a three-second exit fallback. One desktop instance is allowed. Changing adapters explicitly restarts the village; it does not mutate a running round's URLs.

The server serves an explicit application-relative assets path inside ASAR, not the launch working directory. Public scenarios are imported; private environment inputs and command-line scenario files are not consumed. Packaging uses an allowlist and omits source, journals, local backups and node_modules. The bundled server contains its runtime JS dependencies. Electron/Chromium runtime files and license notices remain outside ASAR as appropriate.

The TV uses sandboxing, context isolation and no Node integration or preload bridge. New windows and cross-origin navigation are denied, renderer HTTP requests are restricted to loopback, and permission requests are denied. Native menu callbacks provide fullscreen, light graphics, connection help and adapter restart without exposing privileged IPC to page scripts. No automatic updater or external links are opened. Phones still use plain HTTP on a trusted LAN; anyone reachable on that LAN can join and existing display permissions remain unchanged. This is not an internet-hosted security boundary. The firewall must allow inbound local connections; the app never disables it or changes OS rules.

The host chose unsigned previews and deferred signing/public launch. Draft tag releases require three successful native platform build/smoke jobs. [Desktop procedures](desktop.md) describe installation, signing costs, dependency review, release and physical validation. This supersedes the future-only M8 plan above; signed builds and public distribution are still pending.

The host subsequently verified the local installation and requested that M8 be concluded. Milestone approval does not extend the recorded platform evidence: Intel Mac automated checks and host-reported local installation are established; ARM Mac, Windows, remote release execution and remaining physical checks are still unverified.

## 0.9 About the app

The display lobby opens a local four-page About dialog with project story, named owner, anonymous family, reported model attribution, MIT license, component credits and contribution guidance. The full generated third-party notices are bundled with the renderer; Electron and Chromium supply their own notices alongside the runtime. External links are explicit GitHub project/profile links; Electron opens only that allowlist in the system browser and permits a sandboxed local notices window. Nothing is fetched merely by opening About. Internet is required for external pages. The phone captain can still start a round; a briefing or gameplay closes About.

## Packaging dependency follow-up

The packaging toolchain is pinned to Electron Builder 27.0.0-alpha.18 with its v27 configuration and a scoped node-gyp tar 8 override. This removes obsolete transitive dependencies and the previously reported audit findings. The builder is prerelease software and the tar override crosses a major version: the project does not rebuild native modules, and platform packaging must be checked in CI. Reassess both when a stable compatible builder is available or native rebuilds are enabled.

## Phase 2 quest proposal

**Plan approved December 21, 2026.** The plan extends ADRs 02, 07, 18, 21–23 and 27. See [ADR 28](#m9--a-quest-around-the-existing-village-adr-28) for the implemented short route. See [ADR 29](#m10--private-role-cues-and-shared-challenges-adr-29) for the family challenges. Private packs remain future work. Keep one server, one roster, one simulation loop and one in-memory adventure. Server restart still loses the session. No save service, script interpreter, plug-in system or live AI.

### One owner for each decision

| Location | Proposed responsibility |
| --- | --- |
| `src/game/content` | A strict, typed quest definition with an ID, title and ordered stages. Give each stage a unique ID, map stop, challenge kind, audience, introduction, instructions, bounded parameters, clue and optional bonus. Reference an existing scenario for the village. Validate references, supported kinds, adjacent construction and rescue, and a single reachable final stop. |
| `src/game/mechanics` | Pure functions take state, eligible seats, supplied randomness, server time in ms and an event. Return next state and results. Register each supported kind in a discriminated union with an exhaustive switch. Add a small rule function and tests only when behavior changes. |
| `src/server/lobby.ts` and a focused quest module | Own the session and dispatch validated intents. Keep seats, presence, captain succession, host permissions, fixed steps and publication here. Pass a reproducible draw into mechanics. Project the public view alongside `mission.ts`. |
| `src/shared/lobby.ts` and `src/client/network` | Extend reliable snapshots with an optional quest view and add typed, scoped intents. Retain the existing TV-only volatile movement channel. Send a private role cue only to the currently bound socket when partners need different information. |
| `src/client/display`, `rendering`, `controller` | TV shows board, current stop, coach prompt, discoveries and ending. Reuse the scene and existing build and rescue views. Phones show the current role, relevant controls and captain actions. Keep frame animation in refs. No Three.js on phones. |

### Transitions and recovery

1. **Choose.** In the idle lobby the active phone captain can select the quest independently of the scenario picker. Lock the route and content for the run. Keep the ordinary paths through `selectScenario`, practice, rescue and replay intact outside a quest. Guard legacy TV commands too.
2. **Travel → introduce → play.** Track a run ID, stage index, attempt/turn ID, phase, assigned seats, invitation counts, previous pair, deadline when timed, challenge state, outcomes and shared inventory. Derive the current marker and visited stops from ordered progress. No client animation or speech completion drives play. The captain can shorten introductions. Clear stale input, bursts, transient controls and obsolete clocks on transitions.
3. **Draw.** Randomize ties at the minimum invitation count, drawing without replacement within a pair. Prefer a fresh pairing among equal candidates. Count each invitation once on assignment. Preserve counts across socket replacement for the same reservation. Exclude absent, Help and already-declined seats from redraws this turn. A late join gets its first opportunity on the next draw. Replace a departed role once per eligible candidate, fall back to solo or assist when exhausted. If everyone sleeps, settle any live deadline once and wait before new interactive play. Last seat released clears the run.
4. **Reuse the village.** Today `reset('rescue')` passes `plan.placed` to `startRound` and `round.returnAt` leads to `reset('lobby')`. Reuse the first handoff, recording the build result and launching the adjacent rescue atomically when the board closes with active phones. Keep its frozen starter count, independent clock, Help and late join rules. In quest mode route a win or timeout into settlement instead of the standalone 20-second lobby return. Preserve the standalone reset and replay rotation.
5. **Settle → reveal → travel.** Record success, assisted finish, timeout or skip once per stage. Grant the guaranteed clue and any earned artifact or ability by stable ID exactly once. Map a skipped build to an empty plan. A skipped rescue still yields its clue. Publish the result before advancement. A replay starts a new run with fresh inventory and draws. Lobby exit clears all quest state. Leave mid-stage rewinds out of the first version.
6. **Finale → complete.** Derive the puzzle from visited stops and available rewards. Require no optional item or unvisited stage. Resolve an incorrect choice by narrowing options and allowing guidance. A confirmed solution or assisted resolution leads to the same shared celebration, with an explicit replay or exit.

Accept a new action only for the current run, turn, phase, active socket and permitted role. Validate choice IDs, limits and server deadline before mutation. At the deadline, timeout wins. Deduplicate submissions and advances, including repeated captain taps and messages from replaced sockets. Give a newly connected TV or phone the current view, remaining time, badges, visible clues and any authorized role prompt. Never redraw, restart a timer or grant a reward on reconnect. Update lobby visibility checks in both clients so a map without a build or mission cannot show idle controls.

### Private preparation and release boundaries

- **Existing path.** M6 accepts one external scenario with `--scenario` in production preview. The selected definition is sent wholesale to connected clients. Desktop explicitly uses `publicScenarios`. Neither path today handles a quest pack. Keep answer keys, unused material and family records out of the scenario event.
- **Proposed path.** Rehearse fictional content in M9–M10. In M11 add an explicit production-preview option for one external, versioned JSON quest pack. Reuse M6's real-path, regular file, outside-checkout, size and strict Zod checks. Start with 64 KiB. Reject invalid packs before listening, reporting field paths only. No scripts, image paths, URLs or automatic scanning. Without the option, always load public fiction.
- **Late additions.** Author only approved original adaptations. Key optional cast, prop, power, line and clue overrides by stable stage/slot IDs. Give each trivia card an ID, topic, invitation to consult the room, prompt, allowed choices, correct choice ID, hint and explanation. Validate references, lengths and uniqueness. Keep unfinished cards in private notes. Omit missing slots, use fictional defaults and fall back to a public deck when empty. Add a card or fill a slot, validate and start a second preview on another port between rounds. No code changes or reload of a live game.
- **Visibility.** Project only the current safe text, choices and previously revealed clues. Keep solutions server-side until reveal. Never include the source manifest, identity mapping, raw photos or entire deck in client bundles, snapshots, storage, logs or diagnostics. Anyone on the trusted LAN may see the TV content. There is no private identity check. Review privately on loopback first, disable captures for real content and close the session afterwards.
- **Build isolation.** Git ignore rules do not restrict HTTP serving. The current development server uses Vite middleware from the checkout and defaults to all interfaces. Use a separate clean checkout without local material for development and packaging. Never place submissions under `public/`, import them, or copy private output into `dist/` or `desktop-dist/`. Electron Builder includes those trees even if Git ignores them. Use synthetic markers to test exclusion from builds, ASAR, releases and public launch choices. Review staged files, diagnostics and notices as well.
- **Gathering.** Recommend a rehearsed production browser host with its private pack stored separately. Package only the fictional game for distribution. If a desktop launch is essential for the private night, scope a separately approved local file selection path and test it before relying on it. Preserve the installed desktop fallback, installers and tag. Use a separate worktree, output directory and port for candidates. Switching servers needs a new QR and fresh seats.

See the [roadmap and verification gates](backlog.md#phase-2-roadmap) and [current scenario workflow](content.md). No new CLI option ships with this plan.

## M9 · A quest around the existing village (ADR 28)

The captain starts a separate quest in the idle lobby. The host selects the public Christmas rules even if the previous selection was Cookie Caper. A strict four-entry tuple in `src/game/content/quest.ts` fixes the stage IDs, kinds, audiences and order for this increment. It binds the two timers to the existing game constants. The office has no timer. The fixed layout is specific to this short route.

The server binds a run and turn to the socket’s intent. A new departure, phase change or replacement invalidates earlier controls. Building already has its own unique plan ID. Quest steering, bursts and Help carry scope too. Ordinary TV controls and scenario changes are unavailable during a trip. Only the captain advances the team. Reader and detective actions require a live assignment. Each current helper can change one advisory vote, and sending requires the captain’s current choice. Releasing a badge clears its vote. The LAN trust model is unchanged.

`invitations.ts` ranks all possible single seats or distinct pairs by total previous invitations, then avoids a repeated pair among tied candidates. With fourteen helpers there are at most 91 pairs. The server supplies the random fraction. A role draw freezes its replacement pool until the next turn. Passes consume an invitation. Submitted detective choices stay put. A missed role falls back to an available partner or Holly. With everyone away, deadlines still settle and interactive play waits for a phone. Reconnecting a reservation preserves its history.

Quest building and rescue share the normal placement transfer, patrol physics, frozen goal and clocks. The introduction previews both tasks so nothing interrupts the handoff. Skipping building empties the plan. A quest result clears the square and old return timer immediately. The exhaustive phase projection in `src/server/quest.ts` derives one inventory entry per reward ID from settled outcomes and revealed clues. The browser gets only current choices and visible results. Both partners share the label so there is no secret role channel to maintain. Replaying rotates the gift layout, clears the inventory and draws again. Exiting or losing the last seat clears the run.

The map is a screen-space SVG over the live lobby camera. The playing camera, 20 Hz game loop and 15 Hz TV movement channel stay intact. The marker and takeoff use presentation-only CSS with a reduced-motion fallback. The short fictional quest needs no new server flag, storage, desktop permission, network service or private pack.

## M10 · Private role cues and shared challenges (ADR 29)

The captain’s full trip adds the three typed stops in `src/game/content/challenges.ts` between the M9 rescue result and dispatch. The original four entries still define the short trip. A nonempty shuffled deck marks the full trip. Replay reshuffles the public deck for that route. The strict schema checks unique card IDs, bounded strings, distinct choices and one of three answer IDs. Adding a fictional question changes data alone. An external private loader remains outside M10.

`src/game/mechanics/challenges.ts` owns turns and settlement. The existing draw history spans trivia, both paired games and the office. Each paired invitation covers two jobs, with practice included in the first batting invitation. A swap reverses the jobs without charging another invitation. The original replacement pool persists across the swap. A replacement inherits progress and deadline. Roles collapse to one phone when necessary. Everyone passing reveals the result. Releasing every seat resets the run.

The lobby supplies random draws and monotonic milliseconds. Input and ticks both check expiry before scoring. A partial wrap, hint, lane selection, replacement or assist advances the turn ID, invalidating duplicate intents. The timed swing opens three seconds after lane selection and lasts 2.5 seconds. Untimed mode removes the beat deadline. Waiting for a lane, captain-controlled introductions and reveals have no clock. No phone motion sensor or client clock decides a hit.

The reliable public view contains only the current question and options, public progress, hints and earned discoveries. During play, the server excludes the active describer or caller socket from the common broadcast and gives it a copy with its cue. Recovery projects that same view only for the current binding. The reader has both jobs in solo mode. The TV uses CSS and the same public countdown. A previously seen cue cannot be recalled from someone’s memory. This remains a trusted LAN game.

The witness’s first answer returns at dispatch. A signed statement flags the popular-gift decoy. The last genuine ribbon and its reverse distinguish the two labels, with a check on the true one after a successful wrap. The frozen press lets the captain preview one voted order without sending it. These benefits work alongside the original lantern and rescue deductions. Misses retain guidance and every route permits a guided celebration.

## M11 · External quest packs and a second rescue (ADR 30)

The browser production host accepts one explicit `--quest-pack` separately from `--scenario`. It checks the real path, size (64 KiB), regular file, JSON and strict schema before listening. A pack defaults to loopback. Development and desktop have no pack loading path. Production serves only dist. Keep the development checkout free of sensitive files since Vite can serve project files.

The game selects one question per topic for each trip. The server keeps the unused deck, solutions and slot table. Views receive only current copy, a bounded illustration made of fill and path pairs, actions and revealed clues. The first answer returns at dispatch only after its reveal. A pass or skip can still uncover every necessary clue. A stamp attempt uses the reader’s seat and existing turn guard. Short quests retain the direct light action.

After Snowfield the server switches to the existing public Cookie Caper scenario, creates a fresh round and restores the original village at settlement or exit. The persisted Snowfield outcome distinguishes the second rescue. Both resets clear steering and preserve quest history. The full quest uses four minutes for parcels and 150 seconds for cookies. Standalone and short games keep their original clocks. A successful batting or cookie round grants one shared preview. No private data is added to the scenario catalog.

## M13 · One quest and a host-selected pack (ADR 31)

The default server rejects standalone launches, scenario changes, exploration and the short route, including requests from older clients. Its lobby offers one start action. Earlier controls are exercised by an isolated loopback regression host and the explicit browser scenario authoring preview. The existing mechanics still supply both rescues.

The Electron main process opens the native file chooser and validates the selection against the M11 schema before requesting confirmation. Cancel or invalid input leaves the current server alone. Confirmation replaces the server and QR, passing only validated data in memory. Adapter changes keep this selection until quit. No renderer file access, pack discovery, persistence or dependency on a working directory. Public builds use a clean tree and the archive check rejects unexpected entries. Preserve the previous installed app as an independent server and client.

## 0.10.1 · Packaging dependency compatibility

Electron Builder and the two Mac tooling dependencies import a default object from `plist`. The audited version supplies named exports. A Node 24 resolution hook in `scripts/electron-builder.mjs` directs only that package specifier to the adapter in the builder process. The adapter uses the locked parser and writer. The game, Electron runtime and installed dependency files need no modifications. The pre-push check starts the builder CLI so a broken import fails before publishing a tag.

## 0.10.2 · Optional trivia rotation

The authoritative lobby keeps one in-memory topic offset per server. Each accepted full departure advances it by the number of selected cards. Repeated packets, reconnects and TV reloads do not consume a new draw. The selector groups cards by topic in insertion order and takes a circular slice before drawing one alternative for each selected topic. Old packs retain their original order and public trips still draw four fictional cards. The first selected card remains the witness for that trip. No deck, cursor or answer key is added to network messages.
