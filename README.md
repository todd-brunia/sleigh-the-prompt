# Sleigh the Prompt

A family experiment in AI-assisted game development. We're building **Operation: Save Christmas**, a cooperative adventure for 2–14 people sharing one television, with a phone in each player's hands.

![The first 3D village with a Christmas helper, sleigh and illuminated tree](docs/journey/m1.png)

**M4 Save Christmas** is ready for a [living-room playtest](docs/testing.md#m4-host-review). Rescue Santa’s presents with 2–14 helpers, or explore at your own pace with 1–14. The host approved M3 at `5f94d6b`.

[Read the story behind Sleigh the Prompt and follow the experiment’s scorecard](docs/journey/THE_STORY.md).

## Host the village

Use Node 24 and npm on the MacBook. Connect the TV and put the Mac and phones on the same trusted home network. From the repository root with nvm installed, run

```sh
nvm use
npm ci
npm run build
npm run preview
```

1. Open the printed TV URL in Chrome with hardware acceleration enabled. Move the window to the TV and click the top-right fullscreen button. Press Escape to return.
2. Scan the QR with a phone camera or open the printed Phones URL. Tap a badge and find the matching name, symbol and hat on the TV. Keep the page open. Choose **Leave village** to free the helper.
3. Add up to fourteen players. The TV switches to two rows at nine. An extra phone can wait on the **Village full** screen and pick a helper when a spot opens. Reloading a phone requires picking again. Control-C stops the host and clears the lobby.
4. Choose **How to play** on the TV for an illustrated guide. With at least two helpers, choose **Start rescue** to hear from Holly. Read or skip her briefing, then start the clock. Select **Read aloud** for optional narration when available. For untimed practice, **Explore village** opens with the first helper. Hold and drag the phone joystick. Up moves toward the cottages. A longer drag moves faster. Lift to stop. Match the symbol on your phone to the badge above your hat. Names tuck away when helpers are close together.
5. Use **Invite** on the TV for late arrivals and **Lobby** to regroup. A disconnected phone can pick again once its connection returns. A lost connection can take time to release a helper. Returning to the lobby resets positions and keeps connected players.

### Save Christmas together

The Humbug has scattered Santa’s presents. You have **five minutes** to load **three gifts per starting player**. Anyone can make any delivery. The goal stays the same if someone joins or leaves.

- Walk up to a floating red gift. The gold gift symbol on your badge means you’re carrying one. Step into the gold outline around the sleigh to unload automatically.
- Tap **Snowburst** while steering to freeze nearby purple troublemakers for 2½ seconds. It recharges in five seconds. Protect a teammate on the way to the sleigh.
- A bump slows you briefly and drops your gift. Anyone can grab it. Nobody sits out.
- Tap **Help** on your phone for illustrated instructions. Your helper sleeps safely with a **Zzz** while the team keeps playing. **Resume Playing** wakes you. Drag again to move.
- Watch the TV count and clock. After a win or timeout choose **Play again** or **Back to lobby**. The team returns to the lobby automatically after 20 seconds. **Lobby** ends a round early.

For the optional developer overlay open the TV path `/?perf`. It samples FPS and average frame interval once per second and shows the previous frame's draw calls and triangles. Return to `/` to hide it.

### Network and development

The host listens on all IPv4 interfaces by default. Use this only on a trusted network with peer connections enabled. Anyone who can reach the server can join. Allow incoming connections to Node on the Mac if prompted. Guest Wi-Fi may isolate phones.

The QR uses a private LAN IPv4 address detected on startup. Check that the printed address belongs to the network shared with the phones. If detection picks a VPN or another adapter, set `PUBLIC_ORIGIN` to the full origin of the Mac on the shared network, including scheme and port, then restart. `HOST` sets the bind address and `PORT` changes the port. For example, with the Mac's Wi-Fi address on en0, run

```sh
PUBLIC_ORIGIN="http://$(ipconfig getifaddr en0):4173" npm run preview
```

Use `npm run dev` for Vite development on port 5173. Preview serves the local build on port 4173. Each process has its own lobby. Restart after server changes. See [verification and rollback](docs/testing.md) for the host checklist.

## Follow the experiment

- [Game design](docs/game-design.md) and [delivery backlog](docs/backlog.md)
- [Architecture and decisions](docs/architecture.md) and [contributor instructions](AGENTS.md)
- [Visual direction and assets](docs/assets.md) and [verification](docs/testing.md)
- [Development journal — first light in the village](docs/journey/m1.md)
- [Development journal — joining the village](docs/journey/m2.md)
- [Development journal — room for fourteen](docs/journey/m2-1.md)
- [Development journal — move together](docs/journey/m3.md)
- [Development journal — save Christmas](docs/journey/m4.md)

## License

Original project code and content are available under the [MIT License](LICENSE). Third-party dependencies and future assets retain their own licenses.
