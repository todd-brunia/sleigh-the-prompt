# Architecture and decision records

The approved direction below distinguishes the M2 lobby from planned systems. Add or supersede a numbered decision when a consequential tradeoff changes.

| ADR | Decision | Reason and consequence |
| --- | --- | --- |
| 01 | Wired MacBook TV at / and phone browsers at /controller | One shared view avoids separate world rendering on phones. Home Wi-Fi must permit peer connections. |
| 02 | One authoritative Node process, one in-memory session | Future pure mechanics advance at 20 Hz. Clients submit intent. Restarting loses the session. |
| 03 | React Three Fiber, perspective camera and procedural geometry | M1 uses a fixed three-quarter presentation, instanced shapes, a single snow point cloud, soft contact planes and additive glow. Capping pixel ratio at one limits fill cost on Retina. Skip Drei until a helper earns its dependency. |
| 04 | Future Socket.IO snapshots at 15 Hz | Interpolate on the TV. Start with complete snapshots for simplicity. Test latency on real devices before optimizing. |
| 05 | Horizontal circle and rectangle collisions | Planar play keeps mechanics testable. Defer Rapier until a mechanic requires richer physics. |
| 06 | One strict TypeScript npm package | Node 24 runs the server TypeScript directly. Vite middleware in development and sirv in preview share one HTTP port with Socket.IO. No cloud infrastructure yet. |
| 07 | Typed content and small behavior functions | Reuse behaviors for variants. Introduce abstractions only after repeated examples. No runtime model calls. |
| 08 | Stable local build and separate experiments | Keep a verified build running while an adult edits and tests family ideas separately. Switch between rounds and retain the previous version for rollback. |
| 09 | One lobby seat per connected socket | Opening a picker or TV costs no seat. The server validates each helper claim in arrival order and broadcasts the roster only on changes. Leaving or disconnecting releases the seat. Identity recovery waits for M7. |
| 10 | Split the TV and controller at the browser entry point | A dynamic import keeps the Three.js scene and QR generator off phones. The server provides the advertised controller URL so a TV opened on loopback can still invite LAN devices. |
| 11 | Fourteen named lobby seats with two rows above eight | The same typed list determines picker options and server capacity. A staggered second row keeps the original badge size and leaves smaller groups in their original positions. This arrangement applies only in the lobby. |

## Module map

`src/client/main.tsx` selects the TV at `/` or the picker at `/controller`. Both use `src/client/network` and the wire contract in `src/shared`. The names, symbols and colors in `src/game/content` are the allowlist. Only `src/server` owns the in-memory roster. The socket that claims a name receives confirmation and every connected client receives the ordered list. The quiet lobby needs no simulation tick.

`src/client/display` presents the QR, badges, fullscreen controls and optional performance readout. `src/client/rendering` owns the models, fixed camera, idle motion and snow. The lineup is visual staging. For five or more players the scenery sits farther back to clear the helpers. The seeded scenery and capped pixel ratio remain intact.

Future movement belongs in pure `src/game` mechanics advanced by the server. Clients will send intent and the TV will interpolate snapshots. Add folders only when needed.
