# The Great Christmas Quest · Planning

December 21, 2026 · [Story and scorecard](THE_STORY.md#my-scorecard)

## What I asked for

Could we use AI to turn the ideas I've collected into a Christmas adventure the whole family can play together, including people who never pick up a phone? I asked Codex to inspect the submissions privately, protect the desktop release and propose a 15–25 minute trip with a shared map, different kinds of games and a villain we have to outthink. I wanted the plan before any implementation.

## What I learned

The game already knows how to hand our defenses to the rescue. It also knows how to send us back to the lobby after the result. That second decision is where our trip would end too early. I want to find out whether the journey feels connected before we spend time building extra stops.

There's another useful distinction. I can install the desktop game and play either public adventure. The private story workflow runs through a separate browser host. For Christmas the proposal keeps that separation. I can rehearse the surprise privately and still launch the familiar village if I need it.

Codex drafted a [board and endings](../game-design.md#creative-choices-for-the-host), a [technical plan](../architecture.md#phase-2-quest-proposal) and a [five-milestone roadmap](../backlog.md#phase-2-roadmap). The short route has an ending at M9. The full route follows at M10, the private story at M11. M12 is the first thing to drop if rehearsal time gets tight. M13 checks whichever complete route I approve.

## What was checked

Codex read the local descriptions and topic records, checked reference matches and found gaps that can stay open. No originals were changed. The existing working-tree ignore rule covers the local directory. It is still an uncommitted edit. No files there are tracked. No matching file blobs or selected distinctive strings turned up in reachable local Git history. The comparison also covered the current public assets, browser and server build output and the installed and unpacked Mac application archives.

The package inventory check passed on the unpacked Intel Mac preview. The installed app reports 0.8.0 and the unpacked preview reports 0.9.1. The published v0.9.2 tag points to `cec8468`. Codex reviewed its build inputs and the packaging allowlist. The published installers weren't downloaded or independently inspected. A text scan can't recognize every adaptation. I'll keep the real material away from development servers, builds and public examples.

## Session record

Codex reported GPT-6. Exact variant, reasoning effort, planning duration, my time and allowance usage are unknown. I provided the brief and the submissions. No corrective prompts. This was a documentation session. No implementation clock, clean install, build, game tests, rendering review or physical rehearsal. At the end of planning, my creative choices, roadmap approval and permission to start M9 were pending. I subsequently approved the plan and architecture, authorized [M9](m9.md) and made the four choices in that session.

For each fresh milestone session I'll record the prompt, actual model and effort when available, elapsed implementation including automated checks, my own time, observed usage, creative choices and corrections separately. I'll record what shipped, test results, limitations and a lesson before adding my playtest and approval as separate events.
