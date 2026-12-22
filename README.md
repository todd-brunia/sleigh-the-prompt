# Sleigh the Prompt

A family experiment in AI-assisted game development. We're building **Operation: Save Christmas**, an adventure for 1–14 people sharing one television, with a phone in each player's hands.

![The first 3D village with a Christmas helper, sleigh and illuminated tree](docs/journey/m1.png)

The host [approved M7 after solo testing](docs/journey/m7.md#time-and-approval). It adds an original waltz, action sounds, Starlight celebrations and new pickup locations on replay. Both public adventures work over local Wi-Fi without internet after setup. The group gathering rehearsal remains available.

[Christmas gathering checklist, three-round rehearsal and two-minute rollback](docs/gathering.md)

[Read the story behind Sleigh the Prompt and follow the experiment’s scorecard](docs/journey/THE_STORY.md).

[Phase 2 · The Great Christmas Quest](docs/backlog.md#phase-2-roadmap) includes the approved M9 short adventure and the M11 nine-stage route awaiting private rehearsal. Use the browser host below for the [fictional quest](#play-the-one-gift-mix-up). The published v0.9.2 desktop remains the earlier village fallback.

## Install the desktop preview

The host [verified the local installation and approved M8](docs/journey/m8.md#my-local-validation-and-approval). The [v0.9.2 prerelease](docs/journey/v0-9.md) includes three CI-built installers. Physical checks on other platforms, trusted signing and notarization remain open.

Download the installer from the project owner's shared release link. On Mac choose **arm64** for Apple Silicon or **x64** for Intel, open the DMG and drag **Sleigh the Prompt** into Applications. On Windows choose **win-x64.exe** and follow the installer. No developer tools are required. Unsigned previews may trigger system warnings; public signed downloads are pending.

Open the app, connect the computer and phones to the same home Wi-Fi and scan the TV QR. Allow incoming connections on your private network if prompted. Move the window to the TV and choose **Game → Fullscreen on / off** (F11). The captain's phone controls the game. Quit the app to stop the village. Gameplay works without internet; keep Wi-Fi connected. **Game → Phone connection help** and **Network address** help with firewall or VPN issues.

[Installation details, platform validation and release procedure](docs/desktop.md). Developers can use `npm run desktop:dev` or `npm run desktop:package` after `npm ci`. The browser commands below remain supported.

The TV lobby’s **About the app** button opens Holly’s story, credits, licenses and contribution links. See the [contribution guide](.github/CONTRIBUTING.md) to suggest an idea or send a pull request.

## Host the village

Use a clean checkout without private files for development and builds. Git-ignored files inside the project can still be served by the development server. Use Node 24 and npm on the MacBook. Connect the TV and put the Mac and phones on the same trusted home network. From the repository root with nvm installed, run

```sh
nvm use
npm ci
npm run build
npm run preview
```

1. Open the printed TV URL in Chrome with hardware acceleration enabled. Move the window to the TV. Click **Enable sound**, then the top-right fullscreen button. **Music on** switches to effects alone. **Mute** stops the game mix. Enable sound again after hiding or reloading the TV tab. Press Escape to return.
2. Scan the TV QR and pick a helper. The first available helper is captain. Once the TV is open and fullscreen, the captain can run the game from their phone.
3. Tap **Start Christmas quest** for nine stops or **Short quest** for the four-stop M9 trip. For a standalone game choose an **Adventure** on the captain’s phone. **Save Christmas** is the default. Tap **Start rescue** with one or more active phones, or **Explore village** for untimed practice. The captain can advance or skip the guide’s briefing. During play, the **Captain** menu can show the join QR, restart the rescue or return to the lobby.
4. Build together for **60 seconds**. Pick a candy cane or lantern, tap a number matching the TV, then tap **Build**. Try a new spot or tool with **Replace mine**. Everyone can build at once. The captain can choose **Finish building** in the Captain menu when the team is ready.
5. When rescue begins, drag the joystick and lift to stop. Try **Floating joystick** in the lobby or **Floating stick** during play. Put your thumb anywhere on the movement pad, then drag from there. Tap the large snowflake button with your other thumb. Switch back with **Fixed stick**.
6. If a phone locks or loses Wi-Fi, its helper goes to sleep. Reopen the same controller tab within about two minutes to resume with the same helper and gift. Use **Leave village** in the lobby or Help to free the seat immediately. Control-C stops the host and clears the lobby.

### Play The One-Gift Mix-Up

On the captain’s phone, tap **Start Christmas quest**. One sleigh carries the whole room. Follow the lit trail, visit the square and start building when everyone is ready. **Captain → Finish building** keeps your defenses. **Skip task** discards them. The rescue starts immediately. Allow four minutes on the full route and five on the short route. Win, miss or skip and the shipping label still comes along. The result waits for you.

On the full route, listen to the room before locking in a trivia answer. Describe secret ribbons and swap jobs. Call a lane and swing on **NOW** or choose **Untimed swing**. The captain advances after each reveal. **Pass** gives up a role, while **Captain → Skip task** moves past the rest of that stop. The clues travel with you either way.

After Snowfield, bring everyone back to the village for **Cookie Caper**. Follow the chips and return two cookies per starter to the gold outline in 150 seconds. Use Flour Puff on frozen cookies. Save Santa’s order even if time runs out.

At the office, draw a reader and then detectives. On the full route use the first witness answer and the first Workshop shape to stamp the page. Light the lantern and match the label. Watch the TV for your badge and use your own phone or pass. One phone can handle both jobs. Anyone in the room can suggest an order. Each phone can vote and the captain confirms the team’s choice. A wrong order narrows the list. **Captain → Guided finish** lets Holly help. Use **Play quest again** for a fresh trip or confirm **Back to lobby**. [Couch checklist and automated rehearsal](docs/testing.md#m11-host-review).

### Rehearse an external quest

Build in a clean directory without submissions. Keep private files outside it. Use Node 24 and run these commands from that directory.

```sh
npm ci
npm run build
HOST=127.0.0.1 PORT=4185 npm run preview -- --quest-pack "$HOME/storybooks/trip.json"
```

Use your own absolute file path. Open the TV in a browser and use a second tab at `/controller` for a private review. After review, use `HOST=0.0.0.0` on trusted Wi-Fi for phones. Anyone on that network could see the game. Stop with Control-C. Omit the option for a fictional trip. The desktop stays fictional. See [pack format and rehearsal](docs/content.md#quest-packs).

### Try Cookie Caper

Pick **Holly** and change **Adventure** to **Cookie Caper**. You’re now Waffles, the rabbit with the same heart badge. Crumbot vacuumed up Santa’s snack. Build a **Sugar gate** or **Honey lamp**, deliver a golden cookie per starter, then tap **Flour Puff** near the frozen batch and deliver those cookies too. The team shares the goal. Replay keeps the adventure. Return to the lobby to switch stories.

Try [creating a private adventure](docs/content.md) with the [reusable Codex prompt](docs/scavenger-prompt.md). Both public missions work without any private files.

### Play solo

For **Save Christmas**, pick a helper and tap **Start rescue** on your phone. You’re the captain. For a quick test, tap **Skip & start**, then **Captain → Finish building**. You have five minutes to deliver three gifts, one per wave. Tap **Snowburst** near the last gift to thaw it.

Want company? Choose **Captain → Show QR on TV**. Friends who join before rescue starts count toward the goal. Friends who join during rescue can help with your three gifts. **Play again** rotates pickup sites and starts a fresh round with the current group. Return to the lobby to restore the opening layout.

### Guard the purple trails

Holly shows where the troublemakers will patrol, including in later waves. Each helper can build one structure. Try a **candy-cane barrier** at 6 to turn back the first patrol before it reaches the sleigh. Try a **lantern** at 5 to slow it on the approach. Run straight through both.

Look for your badge and a dashed preview on the TV. A check means the structure is built. If two helpers want the same spot, the first confirmation the server accepts wins. Pick another number if yours is taken. Your previous structure stays until you successfully replace it. Unconfirmed previews vanish when rescue begins.

### Save Christmas together

The Humbug has scattered Santa’s presents. You have **five minutes** to load **three gifts per starting player**. Anyone can make any delivery. The goal stays the same if someone joins or leaves.

- Walk up to a floating red gift. Your helper carries it in their hands. Step into the gold outline around the sleigh to unload. The placard above it shows the team total and current wave.
- Tap **Snowburst** while steering to freeze nearby purple troublemakers for 2½ seconds. It recharges in five seconds. Protect a teammate on the way to the sleigh.
- Clear three waves. The patrols pick up pace, and the final gifts are frozen. Use Snowburst near the ice to free them.
- A bump slows you briefly and drops your gift. Anyone can grab it. Nobody sits out.
- Tap **Help** on your phone for illustrated instructions. Your helper sleeps safely with a **Zzz** while the team keeps playing. **Resume Playing** wakes you. Drag again to move.
- Watch the TV count and clock. After a win or timeout the captain can choose **Play again** or **Back to lobby**. The team returns to the lobby automatically after 20 seconds. **Back to lobby** ends a round early.

On older graphics hardware, try `/?light` for a lighter 3D scene with full-resolution labels. Combine it with measurements at `/?light&perf`.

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
- [Development journal — build together](docs/journey/m5.md)
- [Development journal — family experiment](docs/journey/m6.md)
- [Development journal — gathering release](docs/journey/m7.md)
- [Development journal — The Quest](docs/journey/m9.md)

## License

Original project code and content are available under the [MIT License](LICENSE). Third-party dependencies and future assets retain their own licenses.
