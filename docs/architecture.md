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

## Module map

`src/client/main.tsx` selects the TV at `/` or the picker at `/controller`. Both use `src/client/network` and the wire contract in `src/shared`. The names, symbols and colors in `src/game/content` are the allowlist. Only `src/server` owns the in-memory roster. The socket that claims a name receives confirmation and every connected client receives the ordered list. The quiet lobby needs no simulation tick.

`src/client/display` presents the QR, badges, fullscreen controls and optional performance readout. `src/client/rendering` owns the models, fixed camera, idle motion and snow. The lineup is visual staging. For five or more players the scenery sits farther back to clear the helpers. The seeded scenery and capped pixel ratio remain intact.

In both modes, `src/game/content/square.ts` supplies the rails, circles and rectangles. `src/game/mechanics/movement.ts` limits speed to five world units per second and resolves contact with scenery and other helpers in stable join order. A 50 ms step travels at most 0.25 units, less than the helper radius of 0.6. Movement slides along surfaces when clear. Blocked helpers do not push others.

The TV receives position snapshots in a ref. It smooths movement and turns each frame, projects badges above the helpers and animates boots and mittens in the existing instance batch. It never extrapolates beyond the latest target. Phones receive roster and mission changes and send steering while held. Missed steering updates are expendable. Release is sent reliably when connected, with the server timeout as a fallback.

## M4 onboarding

The TV opens a local briefing before sending the existing start request. The authoritative server starts the round and clock only after the host chooses to start. Cancel and browser reload leave the lobby unchanged. The host may skip the briefing. Replay starts immediately from the result screen. Other TV displays can start independently on the trusted LAN, as with the existing host controls. The start button checks the current roster again, and the server enforces the two-player minimum.

`src/game/content/scenario.ts` holds the guide, character dialogue and contextual TV and phone hints. It uses the existing rescue constants for the goal and duration. The display offers opt-in browser speech synthesis, cancels speech on navigation or dismissal, and always shows the current words. Speech availability and voices depend on the browser and operating system. It is presentation only and does not affect the simulation.

The phone sends a boolean Help request. The server associates it with the socket’s seat and broadcasts sleeping names in the reliable lobby snapshot. Entering or leaving Help clears steering and queued bursts. Only awake positions participate in collision, spawn and rescue checks. The full position list still drives TV rendering. Waking in an occupied spot uses the existing safe spawn search. Leaving, results and mode resets clear sleep. The phone renders the server-confirmed state and remounts its joystick on resume, requiring a new pointer press.

## Rescue data flow

`src/game/content/rescue.ts` defines tuning, gift sites and patrol routes in world units and milliseconds. `src/game/mechanics/rescue.ts` takes the previous round, current positions, a set of burst requests and the server time. It returns the next round without reading a clock or using transport or rendering APIs. The host may end the session early. If the last player leaves, the server clears the square. Otherwise departure removes steering and pending actions and returns any carried gift to the last known position.

`src/server/lobby.ts` handles session transitions and deduplicates bursts per socket-bound helper per tick. `src/server/mission.ts` projects the round into the shared wire types. The reliable lobby snapshot carries team progress, whole seconds, result and helper status. The TV additionally gets positions, loose gifts, enemies and active rings at 15 Hz. The scene uses refs and a shared set of instanced meshes for the floating gifts. Scoreboard changes alone leave the 3D scene intact. Phones render controls and send intent.

## Future content for M6

Keep a public, generic game that runs independently of any private material. Plan small typed variants and scenario data for names, original artwork, ability parameters, collectibles, objectives and story text. Reuse tested behaviors. Private scenarios and source photos stay in a separate local workspace outside version control and public build inputs. An adult reviews proposed AI-assisted changes and tests the scenario between rounds.

## M8 packaging plan

After M7, package the existing local server, renderer and assets in an Electron desktop app. Start the server automatically, wait for it to be ready before opening the TV, advertise the reachable LAN controller URL and stop the server on quit. Keep phone access through the QR and preserve the browser development and preview commands.

Plan for a restricted renderer with context isolation, sandboxing and no Node access. Review navigation, local network exposure, host permissions and any privileged communication. Keep signing credentials in protected release jobs. Use GitHub Actions to build installers for macOS Intel, macOS Apple Silicon and Windows, plan code signing and macOS notarization, and verify the packages before GitHub Release publication. Keep personalized content out of build artifacts. These are future design goals. No desktop dependencies or release jobs are part of M4.
