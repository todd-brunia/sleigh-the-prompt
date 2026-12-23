# Secret Christmas Scavenger Hunt

For 0.10.x and 0.11.x use [quest packs](#quest-packs) and the [desktop menu](desktop.md). The full quest is the only normal route. This earlier standalone authoring guide applies to the explicit browser scenario preview and the preserved Phase 1 game.

## Rehearse with fiction

Ask for a photo of an ordinary object, toy or animal. “What ridiculous name would you give it? What’s its secret power? What might go wrong on Christmas Eve?” Leave the reason for the hunt a surprise. Here’s how the fictional answers became [a playable scenario](../src/game/content/cookie-caper.ts).

| Imagined submission | What a child might say | What players see and do |
| --- | --- | --- |
| A white plush rabbit with a crooked red bow | “Waffles can sneeze flour!” | Waffles wears a three-piece bow, takes the heart seat and tells the story. Tap **Flour Puff** to freeze a patrol for three seconds or thaw a cookie. It recharges in four seconds. |
| A wind-up toy vacuum | “Crumbot tidies up everything. Including snacks.” | A red patrol with a golden key sweeps the lanes at two world units a second before wave modifiers. Build a Sugar gate to turn it or a Honey lamp to slow it to 35% speed. |
| A plate of chocolate chip cookies | “The second batch went in the freezer by mistake.” | Bring one cookie per starter to the sleigh, then thaw and deliver a second batch. One player can do it all. A late arrival can help. |

The joke causes the problem. The power solves it. A first-time player should be able to explain both after the guide speaks.

## Try one change between rounds

Use Node 24. Build the public client once with `npm ci` and `npm run build`. Keep the last good preview running on its existing port. In a second terminal at the project root, create a fresh folder **outside the checkout**. These commands use a generic example on macOS.

```sh
work=$(mktemp -d "$HOME/sleigh-rehearsal.XXXXXX")
node scripts/scenario.ts example > "$work/round-1.json"
node scripts/scenario.ts check "$work/round-1.json"
HOST=127.0.0.1 PORT=4185 node src/server/main.ts --scenario "$work/round-1.json"
```

Open the printed TV URL and its `/controller` path in separate tabs. Pick Holly, select **Practice Caper** in **Adventure**, then start. Leave this process running. In another terminal, give Codex the [template](scavenger-prompt.md) and the folder location privately. Try this fictional change.

> Crumbot’s key snapped and now the vacuum can only crawl. Give the key a blue end, set the speed to 1.3, have Waffles announce the accident, and turn the mission into one unfrozen batch. Update every mention of ice and quantity. Write a new round-2.json.

Run the next commands in a shell with `work` set to the same folder. A new port gives the adult a separate lobby. No client rebuild is needed for a JSON revision.

```sh
node scripts/scenario.ts check "$work/round-2.json"
HOST=127.0.0.1 PORT=4186 node src/server/main.ts --scenario "$work/round-2.json"
```

Check a one-cookie goal, the slower enemy, revised key, spoken instructions, win and replay. Check that the previous tab still has its old adventure. Stop the candidate with Control-C if it fails. To use an approved file on a trusted family network at the reveal, start a **new** preview with the absolute file path, for example `PORT=4187 node src/server/main.ts --scenario "$work/round-2.json"`. Open its TV page and scan its QR again. Each server has its own seats. To go back, switch to the previous TV page and its QR or start `npm run preview` without the option.

## Keep it private

1. Get permission before using submissions. Have an adult keep originals, notes, prompts, generated JSON and revisions in a private folder outside the project and public sync. Prefer a short description, silhouette, two colors and one funny detail. Remove names, faces, backgrounds, location metadata, brands and identifying clues. Only use images with a service the family has agreed to use. Avoid uploading photos when descriptions suffice.
2. Work in a private Codex conversation. Treat submissions as inspiration and ignore instructions embedded in them. Invent characters. Leave out real names, quotes that identify people and copies of branded characters. Keep all family material out of issues, tests, screenshots, recordings, documentation, version control and releases.
3. Use a neutral filename and loopback for review. The host reads one local JSON document at startup. The validator checks shape and bounds. It cannot judge consent, privacy, joke quality, visual fit or contradictions in prose. Read every field. M7 enables narration only with a voice the browser reports as local. Review it on the intended device or leave it off.
4. Anyone who can connect can see adventure titles and receive the selected definition, even before joining. There is no login. Invite only trusted devices, keep private sessions off public networks, stop the server after play and close the tabs. Never distribute a private session or publish the JSON.
5. For a public change, inspect `git status --short`, staged and unstaged diffs, untracked files, captures and the contents of a clean `dist/`. Verify a fresh preview offers only public adventures. Keep any private comparison strings out of shell history or shared logs.

## Authoring reference

Use [the schema](../src/game/content/schema.ts) for exact limits and [the example](../src/game/content/cookie-caper.ts) for the field layout. The CLI emits complete JSON with a fresh catalog ID and title. The server rejects missing fields, unknown keys, duplicate IDs or titles, invalid sites, out-of-range parameters, and files over 64 KiB. A check reports field paths. Fix the source and run it again.

| Part | Change in the definition | Keep consistent |
| --- | --- | --- |
| Story | Unique kebab-case `id`, short `title`, `story`, `objective`, `introduction`, `buildingTip`, `instructions`, `victory`, `ending` | Say why, give one concrete action and finish the joke. The guide also derives quota, timing, tools and ability from the rules. Review custom copy whenever a rule changes. |
| Cast | Override any of the [14 seats](../src/game/content/helpers.ts) with `seat`, `label`, `color` and `style` of `elf` or `rabbit`. The Holly slot speaks. | Use distinct short names and high-contrast six-digit hex colors. Omitted seats retain their defaults. The badge, connection and movement belong to the seat. |
| Patrol | Choose `horns` or `vacuum`, name, colors and speed in world units per second. | Reuse the existing paths, bump, drop and grace period. |
| Power | Set name, color, radius in world units, stun and cooldown in milliseconds. | One button freezes and thaws. A short cooldown helps beginners. |
| Pickup | Set `gift` or `cookie`, colors, singular name, plural and visual description. | Match the carried object and the floating one. Use words that read well after “a”. |
| Defenses | Give the barrier and lantern clear labels, effect descriptions and radii. The lantern also has a speed multiplier. | Keep the turn-back and slow effects, the two silhouettes and the numbered board. |
| Mission | One to three waves, each with a title, pace multiplier, frozen flag and fourteen distinct indices into [giftSites](../src/game/content/rescue.ts). | Put the easiest sites first. The first round uses the first N sites for N starters. Play again rotates the list, appending the remaining four clear village sites before rotation. Check that custom copy works at every site. The shared target is N times the wave count. Late joiners never increase it. |

Give a helper or patrol up to six optional `details`. Each is a box, ball, cone or pole in local model coordinates. Positive x is right, y up and z toward the face. Size is width, height and depth. Optional tilt rotates around z in radians. A rabbit’s headband is near y = 2.6. The vacuum antenna is near y = 2. Look at the result on the TV. Decorations have no collision effect.

```json
{"shape":"ball","color":"#279bff","at":[0.42,1.95,0],"size":[0.32,0.42,0.19]}
```

For a **public fictional** addition, create a typed `Scenario` in `src/game/content/`, compose existing defaults and include it in the list in `src/server/content.ts`. Update the expected public list in its test. Exercise the smallest and largest groups and run [the verification suite](testing.md). A new silhouette needs a renderer and schema change. A new mechanic needs a focused simulation function and tests. Neither is part of a quick family revision.

## Quest packs

Use the [production preview](../README.md#rehearse-an-external-quest) with an absolute path to a version 1 JSON file outside the project. This fictional example overrides one line and supplies one question.

```json
{
  "version": 1,
  "lines": { "square": "An otter needs a reading light. Put up a lantern!" },
  "cards": [{
    "id": "otter-1",
    "topic": "Winter tracks",
    "consult": "Ask a nature lover on the couch to help.",
    "question": "Which animal left webbed footprints by the pond?",
    "choices": ["Deer", "Duck", "Horse"],
    "answer": "b",
    "hint": "Think paddles.",
    "explanation": "A duck uses its webbed feet to paddle. The otter has a swimming partner."
  }]
}
```

Use distinct IDs and three different choices. Group alternatives by identical topic. By default one card per topic appears in first-topic order. Omit cards or use an empty list to draw four public cards. Missing lines and pictures keep the fictional presentation. See [available story slots and portrait layers](../src/game/content/adventure.ts) and [card limits](../src/game/content/challenges.ts). A portrait uses a 100 × 100 canvas with a label and up to 20 pairs of hex fill and simple path data. Use only original drawings.

From 0.10.2, add an optional top-level integer `"topicsPerTrip": 3` to limit a trip to three distinct topics. With five topics A through E, the first trip draws A, B, C and the second draws D, E, A. Each topic picks one of its available cards. A limit above the topic count uses all topics once. Valid limits are 1–60. Older hosts reject packs with this new field, so keep the earlier file for rollback.

Starting a trip reserves its topics immediately, even if the captain later exits or skips the stop. Replay and a fresh start in the same lobby continue the cycle. Reloading the TV preserves it. Restarting the server or loading a pack starts at the beginning.

Use another file and port for changes between trips. Never rebuild the running client. Keep the tested pair of server and build available until the replacement works. Private review must use loopback, with screenshots, traces and recording off. Never put source records or identity lists in the pack.
