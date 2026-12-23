# Sleigh the Prompt · The Great Christmas Quest

One TV, 1–14 phone controllers and a room full of advisers. Can you outsmart Inspector Ditto before he sends everyone the same present?

## Install and play 0.11.0

1. **[Download the desktop preview for your computer](https://github.com/todd-brunia/sleigh-the-prompt/releases/tag/v0.11.0)**. On Mac, check **About This Mac**. Choose **mac-x64.dmg** for Intel or **mac-arm64.dmg** for Apple Silicon. Open the disk image, drag **Sleigh the Prompt** to Applications and eject the image. **Keeping an older game?** Copy the new app to a separate folder instead and open it there. On Windows, run **win-x64.exe** and follow the wizard.
2. **Launch the new app.** This unsigned preview can trigger system warnings. Use only the trusted project download. No developer tools are needed. Connect the computer and phones to the same trusted Wi-Fi and allow incoming connections on your home network. Internet is optional after installation.
3. **Choose your story before joining.** The app opens with fictional content. For an approved private pack, choose **Game → Load family quest…**, select the external JSON and confirm **Load and restart**. Wait for **Family pack loaded** and use the new QR. This clears any previous game. Anyone on this network can see the story. Quit fully to forget the pack.
4. **Play on the TV.** Move the window to the TV, choose **Game → Fullscreen on / off** (F11) and click **Enable sound**. Scan the QR with each phone and pick a helper. The first active helper is captain. Tap **Start Christmas quest**. Give everyone without a phone a job calling pitches, advising on trivia or spotting clues.

[Christmas rehearsal and two-minute fallback](docs/gathering.md) · [Installation help and checksums](docs/desktop.md) · [Story and scorecard](docs/journey/THE_STORY.md)

Only the full quest appears in the lobby. Present rescue and Cookie Caper are stops on the same trip. Allow about 15–25 minutes plus extra time for conversation.

### Play The One-Gift Mix-Up

On the captain’s phone, tap **Start Christmas quest**. One sleigh carries the whole room. Follow the lit trail, visit the square and start building when everyone is ready. **Captain → Finish building** keeps your defenses. **Skip task** discards them. The rescue starts immediately. Drag the joystick to collect gifts one at a time and return to the gold outline. Snowburst thaws ice. The team has four minutes to deliver three per starter. Win, miss or skip and the shipping label still comes along. The result waits for you.

Listen to the room before locking in a trivia answer. Describe secret ribbons and swap jobs. Call a lane and swing on **NOW** or choose **Untimed swing**. The captain advances after each reveal. **Pass** gives up a role, while **Captain → Skip task** moves past the rest of that stop. The clues travel with you either way. For [packs with a topic limit](docs/content.md#quest-packs), **Play quest again** brings in the next topics. Keep the same host open between trips.

After Snowfield, bring everyone back to the village for **Cookie Caper**. Follow the chips and return two cookies per starter to the gold outline in 150 seconds. Use Flour Puff on frozen cookies. Save Santa’s order even if time runs out.

At the office, draw a reader and then detectives. Use the first witness answer and the first Workshop shape to stamp the page. Light the lantern and match the label. Watch the TV for your badge and use your own phone or pass. One phone can handle both jobs. Anyone in the room can suggest an order. Each phone can vote and the captain confirms the team’s choice. A wrong order narrows the list. **Captain → Guided finish** lets Holly help. Use **Play quest again** for a fresh trip or confirm **Back to lobby**. [Couch checklist and automated rehearsal](docs/gathering.md).

## Host the village

Use a clean checkout without private files for development and builds. Git-ignored files inside the project can still be served by the development server. Use Node 24 and npm on the MacBook. Connect the TV and put the Mac and phones on the same trusted home network. From the repository root with nvm installed, run

```sh
nvm use
npm ci
npm run build
npm run preview
```

Open the printed TV address in Chrome. Follow the same QR and phone steps above. Control-C stops the host.

### Rehearse an external quest

Build in a clean directory without submissions. Keep private files outside it. Use Node 24 and run these commands from that directory.

```sh
npm ci
npm run build
HOST=127.0.0.1 PORT=4185 npm run preview -- --quest-pack "$HOME/storybooks/trip.json"
```

Use your own absolute file path. Open the TV in a browser and use a second tab at `/controller` for a private review. After review, use `HOST=0.0.0.0` on trusted Wi-Fi for phones. Anyone on that network could see the game. Stop with Control-C. Omit the option for a fictional trip. On desktop use the Game menu above. See [pack format and rehearsal](docs/content.md#quest-packs).

### Verify before pushing to main

Use a clean checkout with Node 24 and Google Chrome installed. Run `npm ci`, then `npm run verify`. The check stops on an npm audit finding or a failure in strict TypeScript, scenario validation, production builds, Electron Builder startup, Vitest or Playwright. The audit needs registry access. For changes to packaging, also follow the [desktop checks](docs/desktop.md#maintainer-commands).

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
- [Family challenges](docs/journey/m10.md), [personalization](docs/journey/m11.md) and [Christmas release](docs/journey/m13.md)

## License

Original project code and content are available under the [MIT License](LICENSE). Third-party dependencies and future assets retain their own licenses.
