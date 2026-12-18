# Delivery backlog

Use the approved order. Budget 20 hours plus up to ten for contingency, balancing and polish. Protect the complete rescue loop at M4. Stop after each delivery until the host validates it and approves the next one.

| Increment | Hours | Depends on | Acceptance | Verification |
| --- | ---: | --- | --- | --- |
| **M1 Christmas on the TV — approved** | 3 | Approved design | Fullscreen snowy village, illuminated cottages, decorated trees, hero, sleigh and animated snow at 1080p, at least 30 FPS on TV | Build, unit and Chrome tests passed. Cast to TV and approved by project owner. [Capture and measurements](journey/m1.md). |
| M2 Join the village | 2.5 | M1 | QR join, distinct identities, up to eight phones, graceful ninth rejection | Socket tests, eight simulated clients, two physical phones |
| M3 Move together | 3 | M2 | Authoritative joystick movement, solid scenery, safe stops after input loss | Unit test movement and collisions, steer two phones and disconnect |
| M4 Save Christmas | 4 | M3 | Timed collection, delivery, enemy, snowburst, win, loss and replay | Deterministic simulations and a physical playthrough |
| M5 Build together | 2 | M4 | Timed barriers and lanterns on valid sites with consistent conflict handling | Simultaneous placement tests and a build-to-rescue round |
| M6 Family experiment | 1.5 | M4 | Add one new helper and enemy variant without infrastructure changes | Validate definitions, run regression suite and demonstrate both changes |
| M7 Gathering release | 4 | M5 and M6 | Audio, feedback, onboarding, reconnect and offline recovery | Three rounds, 30-minute device rehearsal and rollback within two minutes |

M1 is approved. M2 has not started. Preserve a known-good checkpoint before continuing.
