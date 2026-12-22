# A cleaner release check

I asked Codex to fix the seven high findings I saw after installing dependencies, give me a single check before pushing to main and prepare a patch release. I wanted the changes visible in my own checkout. After the first attempt stalled on the Mac installer, I asked for another pass.

All seven findings led back to one packaging dependency. The first update cleared the audit and then the installer failed before it could even start. Three tools expected a default export that the new parser no longer provided.

I kept the updated parser. The launcher now gives those tools the interface they expect. I also checked a property list containing a date and binary data, because my packaging tool sorts metadata and could otherwise change the binary field into a dictionary.

My new check starts Electron Builder as well as building the game and running the tests. A clean run taught me that the desktop server test needs the built files first. I kept the actual installer checks in the release workflow.

## Session record

December 22, 2026. The earlier record estimates an 08:01 CST start with GPT-6.1 Terra. Its end time is unknown. The GPT-6.3 Astra retry ran from 08:12:16 to 08:20:17 CST (8 minutes 1 second through local verification). I requested the retry once. Reasoning effort, active human time, tokens, credits and allowance readings were unavailable. Remote runner time and physical validation are separate.

## Local results

On Node 24.18.0 both clean installs and full audits reported zero vulnerabilities. The first browser attempt found two servers from the interrupted session still using the test ports. After stopping those servers, I ran the complete verification command successfully. Strict types, scenario validation, both builds, builder startup, 90 Vitest checks and 19 production Chrome flows passed. I inspected the fictional vote screen. The Intel Mac DMG verified, the app passed the signature and archive checks, and both packaged tests passed with fictional content. The usual TV bundle size warning remains.

## Publication

I published the [0.10.1 preview](https://github.com/todd-brunia/sleigh-the-prompt/releases/tag/v0.10.1) on December 22 at 09:10:48 CST after [all three jobs](https://github.com/todd-brunia/sleigh-the-prompt/actions/runs/51080740615) passed. Windows needed a retry after a timeout following an About click. GitHub twice failed to allocate an Apple Silicon runner. The third attempt completed the browser and packaged tests. I checked all three installer hashes. I kept that waiting time separate from implementation.
