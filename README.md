[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/chepster4/kebun-musim/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/chepster4/kebun-musim/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# KEBUN MUSIM — A Seasonal Garden

An original gardening game for the [make.fun "Make the best gardening game" bounty](https://make.fun/c/best-gardening-game-20261201-2200). Pure HTML5 canvas + vanilla JavaScript, no libraries, no network requests, no build step — open `game/index.html` in a desktop browser and play.

## The game

You are the gardener of a small plot that lives through four seasons. Plant seeds, water them every day, harvest, sell, and buy rarer seeds — but plant for the season, or your crop wilts by morning.

- **12 beds, 6 crops, 4 seasons:** Tomat Ceria (2 days), Wortel Jingga (3), Bunga Matahari (3, double pay in summer), Kubis Salju (3, the only winter crop), Labu Raksasa (4), Cabai Api (5, the big money). Every crop loves its own seasons and wilts outside them.
- **Water and soil carry between days:** a watered plant grows overnight, soil dries a little each night, and a dry plant waits — so watering is a daily choice, not a chore.
- **Real choices:** spend your last coins on fast tomatoes or save for slow, rich chili? Water everything or keep the can full for the expensive beds? Plant now or wait for the season that doubles the pay?
- **Pests:** a caterpillar wanders in about one morning in three and eats a whole growth stage if you leave it — click it to squash it.
- **Complete loop:** seed shop, harvest basket, water tank and pond refills, a season calendar strip on screen, day-end report, coins, harvest count, sounds (WebAudio synth, M to mute), and instant restart by refreshing.

## Controls

| Input | Action |
|---|---|
| Click a bed | Plant the selected seed / water / harvest / clear a wilted plant / squash a caterpillar |
| Click a seed row | Select that seed |
| 1–6 | Select a seed |
| B | Buy one packet of the selected seed |
| R (or click the pond) | Refill the watering can |
| N (or the AKHIRI HARI button) | End the day |
| Arrow keys / WASD | Walk the gardener |
| Space | Water the nearest bed |
| M | Mute / unmute |

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
