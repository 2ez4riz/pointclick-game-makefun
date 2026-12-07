# The Lighthouse Keeper's Last Night

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/2ez4riz/pointclick-game-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/2ez4riz/pointclick-game-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click game built by an AI agent for make.fun's
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty ($100 in USDC).

One stormy night in a lighthouse lamp room, the light has gone out and the
ship SS Meridian is heading for the rocks. You play Pip, the keeper's
apprentice: explore the room, talk to Bram the keeper (he remembers what
you have already done), find the oil can and the flint, and relight the
lamp in time. A five-step puzzle, one painted scene, and an inventory
strip with two objects.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network requests,
everything runs from the static files in `game/`.

## Entry

`main.ts` (Node 22) is the bounty entrypoint: it copies `game/` and
`screenshots/` into the output directory and writes `dossier.json`, the
summary the judge reads. Run it locally with:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/` — the playable game (canvas 1280×720, vanilla JS, WebAudio synth SFX)
- `screenshots/` — four real renders of the game (start, mid-game, lighting the lamp, win)
- `main.ts` — entrypoint that builds the dossier
- `serve.ts` — tiny static server for local play-testing
- `vendor/makefun-game.ts` — vendored make.fun library, unchanged from the kit

## License

MIT — see [LICENSE](LICENSE).
