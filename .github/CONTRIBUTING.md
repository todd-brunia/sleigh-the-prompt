# Contributing to Sleigh the Prompt

Welcome to the workshop! Bug fixes and game enhancements are welcome as pull requests. If you have an idea but do not want to write code, open an enhancement issue with what players would experience and why it would be fun or helpful. Todd may use his own AI tokens to explore an implementation; a submission is not a promise of implementation.

Before changing behavior, read [AGENTS.md](../AGENTS.md), [game design](../docs/game-design.md), [architecture](../docs/architecture.md), the [backlog](../docs/backlog.md), and [asset guidance](../docs/assets.md). Discuss substantial changes in an issue first. Keep family information, photographs, private prompts, local addresses and personalized adventures out of issues, pull requests, tests and releases. Use fictional examples.

Use Node 24 and `npm ci`. Run `npm run build`, `npm test`, and `npm run test:e2e`; include relevant manual or platform checks and limitations in the pull request. Preserve browser hosting and the authoritative server boundary. Record provenance and licenses for any added assets or dependencies. Original project contributions are made under the repository's [MIT license](../LICENSE); third-party components retain their own licenses.

Describe the problem, the player-facing result and how you tested it. Keep changes focused and respectful of the approved milestone order. The project owner reviews changes before merging.
