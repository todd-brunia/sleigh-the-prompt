# Architecture and decision records

The approved direction below distinguishes the M1 implementation from planned systems. Add or supersede a numbered decision when a consequential tradeoff changes.

| ADR | Decision | Reason and consequence |
| --- | --- | --- |
| 01 | Wired MacBook TV at / and future phone browsers at /controller | One shared view avoids separate world rendering on phones. Home Wi-Fi must permit peer connections. |
| 02 | One authoritative Node process, one in-memory session | Future pure mechanics advance at 20 Hz. Clients submit intent. Restarting loses the session. |
| 03 | React Three Fiber, perspective camera and procedural geometry | M1 uses a fixed three-quarter presentation, instanced shapes, a single snow point cloud, soft contact planes and additive glow. Capping pixel ratio at one limits fill cost on Retina. Skip Drei until a helper earns its dependency. |
| 04 | Future Socket.IO snapshots at 15 Hz | Interpolate on the TV. Start with complete snapshots for simplicity. Test latency on real devices before optimizing. |
| 05 | Horizontal circle and rectangle collisions | Planar play keeps mechanics testable. Defer Rapier until a mechanic requires richer physics. |
| 06 | One strict TypeScript npm package | Vite serves M1. Later serve the build and sockets from Node with configurable origin and port. No cloud infrastructure yet. |
| 07 | Typed content and small behavior functions | Reuse behaviors for variants. Introduce abstractions only after repeated examples. No runtime model calls. |
| 08 | Stable local build and separate experiments | Keep a verified build running while an adult edits and tests family ideas separately. Switch between rounds and retain the previous version for rollback. |

## Module map

Today, src/client/display mounts the canvas, title and fullscreen controls. src/client/rendering composes models, camera lighting and animation. The seeded generator makes scenery repeatable. The renderer owns only visual motion.

Later, src/client/controller will send touch intent through src/client/network using src/shared messages. src/server will validate inputs, advance src/game/simulation using src/game/mechanics and src/game/content, then broadcast state. Keep characters, enemies, abilities, structures, items, objectives and scenarios as ordinary content definitions where practical. Add folders only when needed.
