# Desktop previews and release procedure

## Installation and play

[Download 0.10.2](https://github.com/todd-brunia/sleigh-the-prompt/releases/tag/v0.10.2) and compare the installer with SHA256SUMS.txt using `shasum -a 256` on Mac or `Get-FileHash` on Windows. Keep the earlier app intact by copying the new Mac app to a separate versioned folder. Follow the [gathering checklist](gathering.md) before inviting guests.

For a private trip, start the new app and choose **Game → Load family quest…** before joining. Select the approved [quest pack](content.md#quest-packs) from outside the app. Confirm **Load and restart**, wait for **Family pack loaded**, then scan the fresh QR. Only use trusted Wi-Fi. Cancel or an invalid file leaves the current game intact. Quit fully to return to fiction. No pack is included in the downloads.

 Pick `mac-arm64.dmg` for a Mac with an Apple chip, `mac-x64.dmg` for an Intel Mac (Apple menu → About This Mac), or `win-x64.exe` for Windows. Files include the version in their names. Downloading requires internet; playing does not.

On Mac, open the DMG, drag **Sleigh the Prompt** into Applications, eject the disk and open the app from Applications. On Windows, open the EXE, follow the installation wizard and launch Sleigh the Prompt. No Node, npm, Git or terminal is needed. Current previews are unsigned: the OS can warn or block installation. Only approve an app you obtained directly from the owner; do not disable system protection globally. Signed public installers are pending.

Connect the computer and phones to the same trusted Wi-Fi. Allow the app incoming connections on private/home networks if prompted. Move its window onto the television, enable sound and use **Game → Fullscreen on / off** or F11. Scan the QR with phones. The captain taps **Start Christmas quest** for all nine stops. Quit from the menu or close the window to stop the server and clear the round.

If phones cannot join, use **Game → Phone connection help**. Check guest isolation, VPNs and firewall permissions. **Game → Network address** lets you select the Wi-Fi adapter and restart the village with a new QR. This clears seats and the round. A network change requires restarting; automatic address selection cannot know which adapter your phones use. Internet can be disconnected at the router while Wi-Fi stays on. No port forwarding is needed or recommended.

## Maintainer commands

Use Node 24. Keep the approved M7 commit available; desktop work does not replace `npm run dev`, `npm run build` or `npm run preview`.

```sh
npm ci
npm run verify
npm run desktop:dev
npm run desktop:package
npm run test:desktop
node scripts/test-package.mjs
```

The last command tests an already unpacked platform build in `release/`. `desktop:package` builds the current host's installer. CI specifies each architecture explicitly. Build-time downloads require internet. The shipped renderer, server bundle, Electron runtime and assets require none. Only fictional content ships. The native menu can load a separate quest pack.

## Release automation

The [0.9.2 prerelease](https://github.com/todd-brunia/sleigh-the-prompt/releases/tag/v0.9.2) provides all three installers and checksums. The Desktop previews workflow builds on pull requests affecting implementation, manual dispatch and `v*` tags. It checks matching tag/package versions, installs from the lockfile, tests mechanics, builds unpacked applications, checks their contents, runs packaged multiplayer smoke tests on Windows and Apple Silicon, and produces DMG (Mac Intel and Apple Silicon) and offline NSIS (Windows x64) installers. Native runners avoid cross-platform packaging assumptions; the labels follow [GitHub’s runner reference](https://docs.github.com/en/actions/reference/runners/github-hosted-runners). Successful tag jobs collect installers and SHA-256 checksums in a **draft prerelease**. The release job alone has repository write permission. It refuses to overwrite a published release. No signing secrets are used.

1. Run the local checks and the platform validation below. Review bundled notices and dependency audit.
2. Set `package.json` and lockfile version together (currently `0.11.0`), commit, then tag that exact commit `v0.11.0` and push the tag when authorized to release. Do not reuse a released version.
3. Review all three successful build jobs and download the artifacts. Complete clean-machine checks on each platform. A failed matrix prevents draft creation.
4. Review the draft's files, hashes, unsigned warning and platform evidence. Publish the prerelease explicitly only after host approval. Copy its release page link for testers. Draft links are not accessible to ordinary family members.
5. To roll back, return to the previous installer or approved browser build. There is no updater, telemetry or migration. Restart loses the session.

Intel CI checks package contents and builds the installer; its hosted runner could not render the village responsively enough for the interactive smoke test. The Intel packaged multiplayer check passed locally. Check the Actions run for the current release before sharing.

## Packaging, signing and costs

Electron Forge offers a modular Electron-native maker pipeline; Electron Builder supplies the needed DMG and NSIS targets and explicit architecture builds with less integration here. Neither requires a paid packaging service. DMG provides familiar drag-to-Applications installation. Full NSIS embeds the runtime, avoiding a network bootstrapper; per-user installation avoids requiring an administrator by default. No store or automatic updater is configured.

The host approved unsigned previews and deferred signing/public launch. Trusted Mac distribution needs an Apple Developer membership (currently $99/year), Developer ID Application certificate, hardened-runtime signing, notarization credentials and a stapled ticket. See [Builder signing](https://www.electron.build/docs/features/code-signing/) and [notarization](https://www.electron.build/v26/docs/notarization/). Windows Authenticode requires a certificate or hosted signing service with provider-specific costs and identity checks; signing does not guarantee immediate SmartScreen reputation. See [Windows targets/signing](https://www.electron.build/win/). GitHub Actions quotas and hosted runner billing depend on repository visibility and account plan. Check the owner's account before sustained builds; no paid service has been purchased.

Before signed distribution, agree on publisher identity, account ownership, budget and credential storage. Add signing only in protected release jobs using repository/environment secrets, never files in the repository or installers. Remove the explicit unsigned Mac setting, require signing to succeed, notarize and staple, verify with `codesign`, `spctl` and `stapler`, and verify Windows signatures with `Get-AuthenticodeSignature`. Mac previews use a local ad-hoc signature for Apple Silicon compatibility; this proves no publisher identity and is not notarization. Windows previews have no publisher signature to validate.

## Manual validation on every target

Record OS, architecture, installer/version, hardware and actual results separately.

- Install on a machine without development tools. Check icon, installer text, launch and uninstall. Confirm no private assets or scenarios, and that license notices and runtime are present.
- Put the TV on an external display. Check fullscreen entry/exit, audio routing, light graphics and couch readability. Scan the actual LAN QR using two real phones, move both helpers, finish a rescue, replay, switch captain and recover a sleeping phone.
- Keep Wi-Fi and local routing active while disconnecting WAN internet. Relaunch and complete a round. Local tests that reject external web requests supplement this test; they do not prove router/firewall behavior.
- Occupy browser port 4173, then launch the app. It should select a different port. Quit, verify its port stops responding and no application process remains, then restart and scan the new QR.
- Deny incoming firewall access: the TV should keep working; phones cannot join. Read connection help, allow the app on a private network, restart and join. Try a VPN/wrong adapter and recover through Network address. Test offline startup and a later Wi-Fi connection followed by restart.
- Test startup failure (for example a damaged test copy with the renderer removed), window close, menu quit and repeated launch. Expect a readable failure dialog and no lingering server. Do not damage the only known-good copy.

Historical M8 evidence follows. The host verified the local installation and concluded M8. The report does not establish a clean-machine install without tools or completion of every physical check above. Those checks, ARM Mac and Windows results, and remote CI execution remain prerequisites for a broader validated release. Public distribution also needs a renewed dependency/security review: the initial packaging-tool audit reported 13 advisories (12 moderate and one high), confined to development tooling. Compatible `npm audit fix` did not clear them. Do not process untrusted archives or build inputs with these tools. No broad major-version override was applied without compatibility evidence. Production runtime dependency audit and artifact inventory should be checked for each release.


## Packaging dependency follow-up

A clean `npm ci` previously reported deprecated transitive packages, an unapproved `electron-winstaller` install script and 13 advisories. The updated lockfile uses Electron Builder 27.0.0-alpha.18, pinned exactly, and a scoped override to `tar` 8 for node-gyp. At that checkpoint, clean installation and `npm audit` reported zero advisories with none of those deprecation or pending-script warnings. The 27 series is a prerelease: verify all three CI installer builds and packaged smoke tests before distributing it, and revisit the pin and override when a stable compatible builder is available. No native modules are rebuilt in the normal packaging configuration; if that changes, revalidate the node-gyp override. Historical advisory counts above describe the earlier tooling, not the updated lockfile.

## 0.10.0 audit

The production audit reported zero advisories. The full audit reported seven high findings through the development packaging dependency `plist@3.1.0`. Keep packaging inputs trusted. A major dependency change needs a separate compatibility check across all three platforms. This preview has no trusted publisher signature or notarization.

## 0.10.1 packaging compatibility

Use `npm run desktop:package` for the host installer. After `npm run desktop:build`, use `npm run desktop:builder -- --dir --publish never` for an unpacked build. Both use the same Node 24 launcher as CI. Invoking Electron Builder directly bypasses the adapter and fails to load the default export expected by its signing tools.

The lockfile and override pin `plist` to 5.2.2. The adapter exposes the parser and writer in the older import format and converts binary values to Node Buffers before Builder sorts the metadata. Revisit the override and launcher when the builder and signing dependencies support the named exports. Recheck audit, installer builds and packaged smoke tests before removing either.
