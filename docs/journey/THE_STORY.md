# Sleigh the Prompt

*December 21, 2026 · A work in progress*

## It started on a walk

Last week I was out for a walk listening to the December 14, 2026 episode of *The AI Daily Brief*, [How GPT-6.3 Astra Changes What You Can Build With AI](https://aidailybrief.ai/e/2026-12-14). I started wondering how far I could get with one of today’s frontier AI models if I gave it a project I genuinely had no idea how to build.

I already had a ChatGPT Plus subscription and some Codex usage available. I could put that toward another business application. But where’s the fun in that?

I’m a software engineer. I’m also **not a gamer**, and I’ve never been a game developer. An immersive, multiplayer 3D video game sounded like something that would have been incredibly difficult for me to pull off even a short time ago. That made it a pretty good experiment.

I kept coming back to Christmas. What if we could get the whole family looking at the same TV, each of us using our own phone to help save Christmas? I especially wanted the younger generation to see what’s becoming possible with AI. I’d much rather hand them a controller than try to explain it.

That’s how **Sleigh the Prompt**, my public experiment in AI-assisted development, became the home of a game called **Operation: Save Christmas**.

## Two conversations with very different jobs

There’s a long-running ChatGPT conversation behind this project. It started with some pretty informal brainstorming. I was using the default settings I had at the time, GPT-6.2 Sol with Medium reasoning effort. I’m still using that same thread.

Sometimes I’m learning enough about game development to ask a better question. How much physics do we actually need to keep an elf from walking through a cottage? If fourteen people move at once, which device decides where everybody is? Sometimes we’re exploring frameworks, 3D rendering or multiplayer architecture. Other times we’re dreaming up game ideas or generating concept artwork to get a feel for the village.

That conversation has become my ongoing thought partner, technical advisor and informal product planning companion. We weigh tradeoffs, break the work into small deliveries and decide what I want to be able to see or play at the end of each one. After each delivery I bring back the results, the things that didn’t work and the new ideas they sparked. That’s where the roadmap evolves.

For implementation I use Codex CLI. My setup is GPT-6.3 Astra with High reasoning effort and automatic permission review. I start a fresh coding session for each milestone. Here’s the rhythm I’ve settled into.

1. I talk through the objective and approach with ChatGPT.
2. I ask ChatGPT to turn that discussion into a focused Codex prompt.
3. I open a new Codex CLI session for that milestone.
4. I let Codex implement the change, run tests and inspect the result.
5. I try it myself. Can I read it from the couch? Does it feel right on a phone?
6. Once I approve the work, I commit it and push it to GitHub.
7. I go back to the original ChatGPT thread with what I learned and work out the next prompt.

One surprise has been how much shorter my implementation prompts have become. The [instructions](../../AGENTS.md), [game design](../game-design.md), [architecture](../architecture.md) and [backlog](../backlog.md) carry the decisions and acceptance checks from one coding session to the next. I can have a wonderfully messy conversation about possibilities and still give a new coding session a very specific job. I decide which ideas make it into the spec and when the result is good enough to move on.

That’s been useful on this experiment. I’m still learning where it works and where it breaks down.

### Matching the model to the work

M4 exposed a practical limit. Several successive gameplay and usability refinements with GPT-6.3 Astra at High reasoning were quickly using up my five-hour Codex Plus allowance. After talking it through with my ongoing ChatGPT thought partner, I decided to try a tiered approach.

- GPT-6.3 Astra at High for complex milestone implementations and architectural challenges.
- GPT-6.2 Sol at Medium for playtesting feedback, incremental refinements and routine fixes.
- GPT-6 Luna for simple documentation and configuration changes when it fits.
- Move up to a more capable model or higher reasoning when the task calls for it.

The goal is to get the most useful work done within a fixed subscription budget, instead of reaching for the most capable model on every task. This is an experiment, not a conclusion that the lower tier will always be sufficient. I’ll note which model and reasoning level I used, the allowance consumption I can observe, and my perceived quality when it helps explain a decision.

Published credit prices and subscription allowance are different things. A published price per credit or token does not tell me how much of my Plus allowance a session used. I’ll keep those records distinct, leave unknowns blank and avoid claiming savings until I have comparable observations.

## What’s surprised me so far

The first milestone was just getting a Christmas village onto the TV. Even that taught me something. The browser tests passed with a floating sleigh and a helper whose boots were buried in the snow. Somebody still had to look at the picture.

Then we went from eight players to fourteen. That sounds like changing one number until you try to read fourteen names above fourteen little heads. We ended up with two staggered rows. When playing together became possible, I also wanted to be able to walk around by myself to try things out. Solo exploration stayed in the game even though the rescue takes a team.

With M4 there’s finally a reason to run across the square. One person can freeze a troublemaker while somebody else gets a present to the sleigh. That’s the kind of cooperation I was hoping for. The automated tests have played through a win and a loss. In my first manual validation I found that new players needed a clearer explanation, so the M4 refinement adds a guide and a briefing before the timer starts. I also wanted someone who missed the explanation to be able to read it on their phone. Now their helper takes a nap while everybody else plays. In a two-player morning test we enjoyed the village and found a different set of interruptions. We kept looking down at our phones or back at the Mac, and a sleeping phone made its helper disappear. The rescue also lost momentum after about 30 seconds. That led to phone captain controls, a score above the sleigh and three waves with a Snowburst finale. In the next playtest, I found the results card was clipped and the fixed joystick could end up off center. I also wanted more space by the tree. The follow-up centered both controls and cleared the tree area during rescue.

I’ve now played through and approved M4. For M5 I wanted the team to have a reason to talk before anybody starts chasing presents. If I put a lantern on the left, can somebody else turn the troublemaker around before it gets to the sleigh? We can each pick a number on our phones and see the plan take shape on the TV.

One detail I like about the design is that changing my mind is safe. If somebody else builds where I was about to move my barrier, I still have my first one. Chrome has already tried the crowded version with fourteen simulated builders. What I haven’t tried yet is asking a roomful of people to agree on a plan in a minute.

I also realized I was asking somebody to help me test every time I wanted to try a rescue. I can’t always talk somebody into that! I asked to open the whole game to one player. Now I can play all three waves on my own, and if someone sees what I’m doing and wants to join, I can put the QR code back on the TV from my phone.

I tried M5 on my own, and it looked good to me. I approved Build Together and asked Codex to try the family experiment.

## My scorecard

My observation so far is that **the first four milestones each took less than an hour to implement and together used less than 20% of my weekly Codex allowance on ChatGPT Plus**. Those are my estimates. The repository doesn’t have independent timing or usage telemetry. I’m talking about implementation here. Planning in ChatGPT and my hands-on validation are separate activities.

M2 grew an extra step when we made room for fourteen. I’ve listed that work as M2.1, just as it appears in the backlog. I don’t have a separate figure for that step or a final time for this M4 session. The hours in the backlog are planning budgets.

| Delivery and status | Codex model / effort | Implementation | Human time | Usage | Corrective prompts | What we built, checked and learned |
| --- | --- | --- | --- | --- | --- | --- |
| [M1](m1.md) · Approved | GPT-6 / — | <1 h¹ | — | — | — | Snowy village, fullscreen and animation. Chrome and a TV cast passed. Looking at the picture caught the floating sleigh. |
| [M2](m2.md) · Approved | GPT-6 / — | <1 h¹ | — | — | — | QR lobby. Chrome filled eight seats and tested a ninth phone. We checked physical joining on the expanded version. |
| [M2.1](m2-1.md) · Approved | GPT-6 / — | — | — | — | — | Fourteen in Chrome, three connected on the HDMI TV. A second row made room for names and faces. |
| [M3](m3.md) · Approved | GPT-6 / — | <1 h¹ | — | — | — | Fourteen simulated joysticks and my two-player HDMI check. Trying the controls solo mattered, too. |
| [M4](m4.md) · Approved | GPT-6.3 Astra / High¹ | — | — | — | — | Automated win, replay and five-minute timeout. Manual validation led to phone Help, a captain, reconnection and three rescue waves. I confirmed gameplay in a family playtest. |
| [M5](m5.md) · Approved after solo playtest | GPT-6 / — | ~15 min² | — | — | 0 | One minute to build barriers and lanterns. Chrome filled fourteen sites and started a 42-gift rescue. Testing the handoff caught leftover controls on the captain’s phone. |
| [M5 solo follow-up](m5.md#solo-rescue) · Validated and approved | GPT-6 / — | ~9 min² | — | — | 0 | One phone can start and restart. Chrome finished all three gifts and replayed. A friend can join mid-rescue without changing the goal. |
| [M6](m6.md) · Approved after solo playtest | GPT-6 / — | ~20 min² | — | — | 0 | Cookie Caper, a captain’s adventure picker and a private authoring prompt. Chrome ran a second fictional cast and goal from JSON. I tested the completed adventure in single-player mode and approved M6. |
| [M7](m7.md) · Approved after solo playtest | GPT-6 / — | ~41 min² | — | — | 1 audio report | I picked the music, sounds, celebration and replay variation. Chrome checked three wins in a row and five timed rounds with fourteen simulated controllers. I tested solo, said it looked great and approved M7. Group rehearsal and HDMI audio remain open. |
| [M8](m8.md) · Approved after local installation validation | GPT-6 / — | — | — | — | 0 | I chose the lantern-lit tree and unsigned previews. Codex built an Intel Mac DMG and exercised packaged QR joining, two simulated phones, fullscreen and shutdown. I verified the local installation and concluded M8. Three platform CI targets are configured; other-platform testing, signing, remote CI and remaining physical checks are still open. |
| [0.9 About](v0-9.md) · Host review pending | GPT-6.1 Terra / — | — | — | — | 0 | I asked Holly to tell the village’s origin, thank the people and tools behind it, show the licenses and invite ideas and contributions. Physical review remains pending; the 0.9.2 prerelease has three CI-built installers. |
| [Phase 2 planning](phase-2-plan.md) · Plan approved | GPT-6 / — | Planning only | — | — | 0 | I supplied the vision and collected ideas. Codex reviewed the game and local inputs, checked privacy and proposed M9–M13. I approved the roadmap and architecture and authorized M9. |
| [M9](m9.md) · Approved December 21, 2026 | GPT-6 / — | 20 min 17 s | — | — | 0 | I picked Ditto, the mix-up, the order puzzle and the trail. 79 Vitest checks, 15 production browser flows, two fourteen-seat timeouts and Intel Mac smoke passed. Holding the result kept the room together. |
| [M10](m10.md) · Confirmed complete | GPT-6 / — | 3:47:45 elapsed including a gap | — | — | 0 | I picked trivia, paired wrapping and batting. 88 Vitest checks, 17 production Chrome flows, a fourteen-seat trip and the Intel Mac smoke passed. All fourteen got a featured job before dispatch. |
| [M11](m11.md) · Confirmed complete | GPT-6 / — | 0:13:45 elapsed | — | — | 0 | I approved the story privately. Nine stops, separate previews, 90 Vitest checks, 18 Chrome flows across runs, fourteen-seat rehearsal and Intel Mac smoke. |
| M12 · Deferred | — | No implementation | — | — | — | I protected rehearsal time before Christmas. |
| [M13](m13.md) · 0.10.0 published, rehearsal pending | GPT-6 / — | 0:12:32 elapsed | — | — | 0 | One quest, separate local pack, independent review, 90 tests, 19 browser flows, three installer builds and Intel fallback check. |
| [0.10.1](patch-0101.md) · Published | GPT-6.1 Terra and GPT-6.3 Astra / — | Retry 0:08:01, earlier elapsed unknown | — | — | 1 retry | Zero audit findings, 90 Vitest checks, 19 Chrome flows and two packaged Intel tests. |
| [0.10.2](patch-0102.md) · Group review pending | GPT-6.3 Astra / — | 0:06:12 | — | — | 0 | I chose a fixed number of questions. Two simulated trips covered the whole deck. 91 Vitest checks, 19 Chrome flows and two Intel packaged checks passed. |
| [0.11.0](minor-0110.md) · Host review pending | GPT-6 / — | 0:06:50 including topic choice | — | — | 0 | I kept every previous question and verified two trips covered every topic. 91 unit, 19 browser and two Intel desktop tests passed. |

My M13 implementation session ran December 21, 2026 from 21:19:35 to 21:32:07 CST (0:12:32 elapsed through local verification and notes). GPT-6 with a separate GPT-6 review. I chose the private revision, confirmed publication scope and asked for the additional review. No corrective gameplay prompts. Reasoning effort, active human time, tokens, credits and allowance readings were unavailable. Remote builds, publication and manual validation are separate.

My M11 implementation session ran from 15:06:54 to 15:20:39 CST on December 21, 2026 (0:13:45 elapsed including automation and notes). GPT-6. Reasoning effort, active work time, human time, tokens, credits and allowance readings were unavailable. I gave no corrective prompts after the private creative review. Manual validation is separate.

My M10 implementation session ran from 10:27:35 to 14:15:20 CST on December 21, 2026 (3:47:45 wall time including tests and notes). There was a gap in observations from 10:39:32 to 14:09:37 while checks ran and the session paused. Active implementation time is unknown. Codex reported GPT-6. The variant, reasoning effort, tokens, credit consumption, start and end allowance readings and my own time were unavailable. I made two game selections before implementation and gave workspace directions during it. No gameplay corrections requested. Planning and manual validation are separate.

My M9 implementation clock ran from 08:53:21 to 09:13:38 CST on December 21 after my four creative choices. It includes automated checks and notes. I have no separate effort, allowance, credit or human time readings. I reported a stuck character during my review and approved M9 after the reset correction.

My first tagged distribution build exposed a Windows path assumption. The runner used separate drives for the checkout and temporary files. Codex corrected the check and retained the original tag. The [next run](v0-9.md) built all three installers.

When `npm ci` reported deprecated packaging dependencies and security advisories, I asked Codex to clean them up. A pinned preview of Electron Builder and a targeted dependency override produced a clean audit; the 0.9.2 preview tooling built all three installers in CI, while physical validation remains open.

¹ My reported estimates and current Codex settings. Earlier journal entries identify the model only as GPT-6. I haven’t filled in more precise versions or effort levels retroactively. A dash means I don’t have a separate measurement or record. It doesn’t mean zero. For future entries I’ll record elapsed implementation time separately from my own time, usage when I can measure it, and how many follow-up prompts I needed to correct the implementation.

² Elapsed time on the development machine from the first repository check through implementation, automated verification and documentation, rounded to the nearest minute. I don’t have an effort setting, token count or credit reading for this run. Planning and my physical playtest are separate.

## A surprise for Christmas

I want to try a **Secret Christmas Scavenger Hunt**. Before Christmas we’ll ask the cousins to send us pictures of toys, animals, things around the house and anything they think might secretly be magical. Give it a ridiculous name. What’s its superpower? The part we’ll keep a secret is what we’re going to do with their answers.

Think Mad Libs meets game development. With a little help from AI, we’ll see if we can turn those ideas into recognizable, original characters, troublemakers, powers, collectibles, mission objectives and a funny Christmas backstory. I want that moment when somebody looks at the TV and realizes where a character came from. The photos, family details and personalized game content will stay private.

Then I want to let them in on the experiment. What should happen next? We’ll take their ideas, work with AI and have an adult try out the changes between rounds. I hope the real surprise is how quickly they can go from playing the game to helping create it.

For the rehearsal I asked Codex to make everything up. A stuffed rabbit named Waffles gave a toy vacuum the power to tidy Christmas. There went Santa’s cookies. The part of [Cookie Caper](m6.md) I was most curious about is what happens when somebody says, “What if the vacuum broke?” Codex tried that twist in a separate copy of the story. One browser had the original hunt. Another had a slower vacuum and a one-cookie mission. Both used the same game. I have now tested Cookie Caper by myself and approved M6.

I can try the [prompt](../scavenger-prompt.md) again with a different idea and leave the round everyone likes running. The real scavenger hunt is still a surprise.

## What should saving Christmas sound like?

For [Gathering Release](m7.md) I tried changing step four of my routine. I wanted to be in the room for the creative decisions. Codex put three original music sketches and two sets of sounds in a little listening room. I could click a button and see gold stars rising over the same village I’d been playing in. I chose a waltz, bells and wood, and the stars. I kept the familiar first round and asked for the presents to move on replay.

I still want Codex to work out how to recover a sleeping phone. I want to decide what saving Christmas sounds like. Having something I could play before making that choice gave me a way to do both. My next check is with the TV speakers, the phones and the people who’ll actually be playing.

For M8 I asked for a standalone Electron app for Mac and Windows. The Intel Mac preview now bundles the game and starts its own server. I chose a snowy tree icon and asked to begin with unsigned previews. I verified the local installation and asked to conclude M8. Additional phone play checks and the other platforms still need their own evidence. Someone should be able to install it, open it on the TV and have everybody scan the code on their phones. The browser version will still be there for development and hosting. Both ideas are on the [roadmap](../backlog.md).

## What if the person with the answer doesn't have a phone?

I started out wondering whether I could get AI to help me build a game. Now I have a game I can install. I've also received ideas from my family, including the cousins. That changes what I want to find out this Christmas.

Picture one of the kids getting a question on the TV. Instead of looking down at the phone, they turn around and ask, “Who here knows about this?” Somebody who was perfectly happy watching from the couch gets to explain something they love. A few stops later, the whole room needs that answer to outsmart the person trying to ruin Christmas.

That's the moment I want to build [The Great Christmas Quest](../game-design.md#phase-2--the-great-christmas-quest) around. I want somebody to recognize an idea they sent in, laugh at what it's doing in the village and then discover it's useful. The surprise belongs to the family. I can share how we built it here and keep their part of the story private.

Christmas is a few days away. I asked for a [plan](phase-2-plan.md) that gets us all the way to an ending as early as possible. I still want a say in the villain, the board and the games, just as I did with the music. I’ve now picked the villain, board and ending for the first trip. I played the quest, reported a reset problem and approved M9 after the correction. I'll keep the desktop game ready while we try each new piece in its own session.

## One order for the whole world

I picked Inspector Ditto. He checked the list twice, found socks on both lines and decided he could save a lot of time by sending everybody socks. I wanted the family to outsmart him with one instruction.

[The One-Gift Mix-Up](m9.md) starts with one sleigh on a [lantern trail over our village](m9-map.png). There’s a reason to remember what happened at the last stop. If somebody built a barrier, the light is bright enough to spot a fake order. And if we didn’t save any gifts, we still have a torn label to work with.

Here’s why I wanted an end-to-end test. After five minutes, the simulated team had missed the goal. Twenty seconds later the old game would have sent everybody back to the lobby. This time all fourteen helpers still had a mystery to solve. They voted and got the sleigh in the air.

What I haven’t learned yet is whether the person sitting on the couch without a phone will be the first one to figure it out. That’s a question for my playtest. I’ll make that call before we add any more stops.

## Who gets to swing?

I wanted three different skills on the same trip. I chose [Ask the Room, Workshop and Snowfield](m10.md). The first game gives somebody without a phone a chance to talk me out of my answer. In the second I might know the pattern and still need somebody else to tap it in. Then I get to call a pitch or swing at a snowball.

I was wondering how far around the room we’d get with fourteen people. In the automated trip everybody had a featured job before the sleigh reached the office. That still leaves the question I care about most. When it’s somebody else’s turn, will I be watching the clock or yelling “Swing”?

I asked Codex to keep the work visible in my open editor. We kept the running game and the build in a separate clean directory. That mattered when a rebuild interrupted the first TV reload check. The next rehearsal used the same server and client all the way through.

## What did the cookies have to do with it?

I already had a game where a toy vacuum scattered Christmas cookies all over the village. I wanted it to matter in the [longer adventure](m11.md). Now the whole room gets back on its feet, at least in the village, just before we have to outsmart Ditto.

What interests me is what happens after the chase. Santa has one instruction about cookies and everybody can still have a different favorite. Will somebody on the couch see how that helps with the presents before the game tells us?

I approved the creative direction privately. The next part is mine to judge. I want to see who spots a familiar idea first and whether it gets a second laugh when it comes back.

## Where I am today

**This is amazing!**

The amount of intelligence available to an individual at such an accessible cost is mind-blowing. I went for a walk with a podcast in my ears. Now I’m thinking about how close a purple troublemaker should be able to get to an elf carrying a Christmas present.

What excites me is that I could imagine something ambitious in a field I knew very little about, learn enough to make informed decisions, describe what I wanted and see it take shape so quickly. I can have a conversation to learn, give a coding agent a real piece of work and then pick up my phone and decide for myself how it feels.

That’s the shift I want to share with my family. And if we can save Christmas together in the process, even better.

In my first M9 review I hit a stuck character. The first reset button failed in the quest. Codex corrected the command and verified the recovery in Chrome. I approved M9 on December 21 after the correction. I didn’t provide a separate physical retest report. I also clarified that I want the finished Phase 2 game to open into the quest, with our family material reviewed privately in M11.


## What I left out for Christmas

I had time to ask for another game. I also had a date when I wanted to sit down and play this one with my family. I deferred M12 and asked for [one trip from the first invitation to the final order](m13.md).

One thing I learned from a second set of eyes was how much could ride on two words. If I tapped “Skip task” because nobody knew an answer, I could miss every question that followed. Now the warning tells me exactly what I’m giving up and how to reveal just one answer.

The [unsigned preview](https://github.com/todd-brunia/sleigh-the-prompt/releases/tag/v0.10.0) went out after all three builds passed. Even after the cookie clock ran out and the captain sent the wrong order, the simulated group could still get the sleigh into the air. My family gets the last word on whether it was fun.

## Seven warnings and one broken installer

I saw seven warnings after a clean install. [The first fix](patch-0101.md) made every warning disappear, but the tool that turns my game into a Mac app stopped working. Now the check I run before pushing also starts that tool. I still want to see an installer open and a phone join before I trust a release.

## Room for another turn

More suggestions arrived. I liked the idea of [keeping the trip the same length](patch-0102.md) and saving some surprises for the next one. Now if we play again, we start with what we missed.

## A late change

I got a few more trivia suggestions before Christmas. I wanted everyone to keep their place in the rotation. With the [new pack](minor-0110.md), I could include the new topics on our first trip without adding a turn. I still need to try it with the room.

## After the gathering

I’ll come back here to record who joined in, which moments worked and what I’d change after seeing the whole room play.
