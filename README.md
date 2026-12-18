# Sleigh the Prompt

A family experiment in AI-assisted game development. We're building **Operation: Save Christmas**, a cooperative adventure for 2–8 people sharing one television, with a phone in each player's hands.

![The first 3D village with a Christmas helper, sleigh and illuminated tree](docs/journey/m1.png)

**M1 is approved after TV validation.** This is an animated 3D scene. Phone joining, movement and the rescue mission are future milestones.

## See the village

On the MacBook, use Node 24 and npm. With nvm installed, run the following from the repository root.

```sh
nvm use
npm ci
npm run dev
```

Open the local URL printed by Vite in Chrome with hardware acceleration enabled. Connect the TV via HDMI or USB-C, move the window to the TV and click the top-right fullscreen button. Press Escape to return. Stop the server with Control-C.

For a production rehearsal run `npm run build` followed by `npm run preview`. All scene resources are local.

## Follow the experiment

- [Game design](docs/game-design.md) and [delivery backlog](docs/backlog.md)
- [Architecture and decisions](docs/architecture.md) and [contributor instructions](AGENTS.md)
- [Visual direction and assets](docs/assets.md) and [verification](docs/testing.md)
- [Development journal — first light in the village](docs/journey/m1.md)

## License

Original project code and content are available under the [MIT License](LICENSE). Third-party dependencies and future assets retain their own licenses.
