# Christmas gathering checklist

Use this for the physical M7 decision. Leave the boxes open until you have tried the steps on the gathering hardware. Keep any identifying notes outside the project.

## Before guests arrive

- [ ] Plug in the Intel MacBook and connect the HDMI TV. Choose 1920 × 1080, Chrome at 100%, hardware acceleration on, TV audio selected. Close extra rendering tabs and background jobs. Prevent host sleep. Charge the phones.
- [ ] Prepare while internet is available. In the checkout run `nvm use`, `npm ci`, `npm run build` and `npm run preview` with Node 24. Keep the terminal open. The game runs from local files after setup. No installation or downloads during the party.
- [ ] Use a trusted network that permits direct connections. Check that the printed controller address belongs to the Mac’s shared network. If a VPN or guest Wi-Fi interferes, see [network setup](../README.md#network-and-development). Allow Node through the Mac firewall on that network.
- [ ] Prepare and test [the M6 fallback](#two-minute-rollback) before going offline. Keep the fallback terminal ready and its tab bookmarked. Verify the two public stories. Use a separate port for any adult-approved, privately rehearsed story. Keep family files and photos out of the checkout.
- [ ] Open the M7 TV URL with `/?perf`. Choose **Enable sound** and fullscreen. Start at low TV volume. **Music on** switches to **Effects only**. **Mute** stops the game mix. Optional **Read aloud** in the briefing has its own switch and needs a local English voice. Everything can be played silently.
- [ ] Scan the M7 QR on at least two physical phones if possible, ideally Safari and Chrome. Try the printed link if scanning fails. Match each symbol. Choose **Floating joystick** to start a drag anywhere on the pad. Try **Keep screen awake** if offered. Use **Explore village** for a practice lap.

## Thirty-minute device rehearsal

Start a stopwatch. Keep the same server running for **at least 30 minutes** and finish at least three rounds. Add rounds or practice to reach 30 minutes. If possible, try the largest expected group. Leave the TV in the foreground. Record actual player count, FPS range, persistent drops, lag and confusing moments separately from automated results.

1. **Teach and win.** Choose Save Christmas. Let a newcomer follow the full briefing, then explain how to build, collect and deliver. Try local narration if available. Check words from the furthest seat. Tap the same site on two phones, confirm together, then have the other player choose again. Wait the whole minute. Expect five minutes and three gifts per active starter. Steer with eyes on the TV, lift to stop and burst with a second thumb. Try both orientations. Listen for placement, pickup, snow, freeze, bump, delivery, a wave change and the final cadence. Make sure people can talk over the waltz. Check the shared count, gold stars and replay buttons.
2. **Replay and recover.** Choose Play again within 20 seconds. Verify a fresh board, a different opening gift and the same rules. Finish building early. Show the QR from the captain menu and join late. Check the target holds. Lock the captain’s phone while carrying. Another phone should take over. Reopen the same tab within two minutes. Confirm the badge, cargo and stick choice return and steering waits for a new drag. Open Help, switch Wi-Fi off briefly on that phone, restore it, then resume. Try a TV reload and re-enable sound. Allow the mission to time out. Check the score, advice and automatic lobby return after 20 seconds.
3. **Play without internet.** Disconnect only the internet uplink if practical while keeping the local router, host and phones connected. Disable cellular fallback on test phones and stay on Wi-Fi even if warned. Reload the TV and join from a fresh browser tab. Pick Cookie Caper. Try effects alone and mute. Check Waffles, the Honey lamp, Flour Puff and the frozen batch. Complete the hunt. Repeat with reduced motion on the TV computer. The new stars should be still. Restore the uplink after the test.

- [ ] During extra play, leave one phone away for over two minutes. Watch the seat free and any held gift drop. Return and pick again. If everyone leaves or expires, expect a fresh lobby. With only one phone, check solo recovery before testing expiry.
- [ ] Look for sustained **30 FPS or better**. If the Mac struggles, switch the TV path to `/?light&perf` and re-enable sound. This keeps the labels sharp and draws fewer 3D pixels. Repeat the busiest wave. Record the mode that passed. Use `/` or `/?light` on the day.
- [ ] Ask which part people want to play again and whether the final wave feels fair. Verify the muted game is understandable. Note actual rehearsal time, outcomes, issues and your approval separately. Hold release if the group cannot play, read, recover or sustain the target.

## Two-minute rollback

The delivery Mac has a local ignored `dist-m6-approved/` copy of the approved M6 client and matching server at `ffca7a7`. It uses the parent installation. From another terminal in the project, run

```sh
cd dist-m6-approved
PORT=4175 npm run preview
```

On a different machine, prepare the fallback **in advance** from the project root instead. Use a new directory and keep its installation intact.

```sh
git worktree add --detach ../sleigh-m6 ffca7a7
cd ../sleigh-m6
npm ci
npm run build
PORT=4175 npm run preview
```

If you used a manual PUBLIC_ORIGIN, update its port for this server or unset it for automatic detection. Keep the fallback on the same trusted LAN. Leave this process running, close its TV tab after the check and save its URL.

1. Start a separate stopwatch when you decide to switch. Exit fullscreen and close the M7 TV tab to stop its audio and rendering. Leave the current server alone until the group is back in play.
2. Open the saved M6 TV URL, enter fullscreen and have everyone scan **that QR** and pick helpers again. No seat or score transfers between servers. Expect the approved M6 presentation without the M7 soundtrack.
3. Start rescue, skip the briefing and finish building. Stop the watch when everyone can steer. Aim for **under two minutes**. Log the time and number of phones. Keep M6 if M7 is unreliable. End unused servers with Control-C.

For a short dropout, keep the controller tab open and reconnect to the same Wi-Fi. A server restart clears all seats. If the LAN itself fails, restore it or move the Mac and phones onto another tested local network and restart for a fresh QR. Both builds need that local connection.

## On the day

- [ ] Confirm the tested port, TV sound level, graphics mode, QR and fallback. Use the approved build. Do a short solo pickup before inviting the group.
- [ ] Show one drag, one delivery and one burst. Let the captain take over. Keep the guide available and give new players time to try building.
- [ ] After play, stop all servers, close controller tabs and restore power and network settings. Keep private content private.
