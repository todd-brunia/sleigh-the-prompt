# Sleigh the Prompt

A family experiment in AI-assisted game development. We're building **Operation: Save Christmas**, a cooperative adventure for 2–14 people sharing one television, with a phone in each player's hands.

![The first 3D village with a Christmas helper, sleigh and illuminated tree](docs/journey/m1.png)

**M4 Save Christmas** has been [playtested by the host](docs/journey/m4.md). Rescue Santa’s presents with 2–14 helpers, or explore at your own pace with 1–14. The host approved M3 at `5f94d6b`.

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
2. Scan the TV QR and pick a helper. The first available helper is captain. Once the TV is open and fullscreen, the captain can run the game from their phone.
3. Choose **Explore village** for solo practice or **Start rescue** with two or more active phones. The captain can advance or skip Holly’s briefing. During play, the **Captain** menu can show the join QR, restart the rescue or return to the lobby.
4. Drag the joystick and lift to stop. Try **Floating joystick** in the lobby or **Floating stick** during play. Put your thumb anywhere on the movement pad, then drag from there. Tap the large Snowburst area with your other thumb. Switch back with **Fixed stick**.
5. If a phone locks or loses Wi-Fi, its helper goes to sleep. Reopen the same controller tab within about two minutes to resume with the same helper and gift. Use **Leave village** in the lobby or Help to free the seat immediately. Control-C stops the host and clears the lobby.

### Save Christmas together

The Humbug has scattered Santa’s presents. You have **five minutes** to load **three gifts per starting player**. Anyone can make any delivery. The goal stays the same if someone joins or leaves.

- Walk up to a floating red gift. Your helper carries it in their hands. Step into the gold outline around the sleigh to unload. The placard above it shows the team total and current wave.
- Tap **Snowburst** while steering to freeze nearby purple troublemakers for 2½ seconds. It recharges in five seconds. Protect a teammate on the way to the sleigh.
- Clear three waves. The patrols pick up pace, and the final gifts are frozen. Use Snowburst near the ice to free them.
- A bump slows you briefly and drops your gift. Anyone can grab it. Nobody sits out.
- Tap **Help** on your phone for illustrated instructions. Your helper sleeps safely with a **Zzz** while the team keeps playing. **Resume Playing** wakes you. Drag again to move.
- Watch the TV count and clock. After a win or timeout the captain can choose **Play again** or **Back to lobby**. The team returns to the lobby automatically after 20 seconds. **Back to lobby** ends a round early.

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
