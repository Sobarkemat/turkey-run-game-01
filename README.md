# Turkey Run — Kabur dari Thanksgiving

![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)
![rank](https://make.fun/badge/turkey-run-game-01/Sobarkemat/turkey-run-game-01/rank.svg)
![reward](https://make.fun/badge/turkey-run-game-01/Sobarkemat/turkey-run-game-01/reward.svg)

A complete 2D canvas runner: a turkey escapes becoming Thanksgiving dinner. The farmer
chases from behind, burning ovens block the track, carving knives drop from the sky, and
corn is the only thing worth stopping for. Run 1000 metres through the barnyard, the
cornfield and the farmhouse kitchen — and get away.

## How to play

- The turkey runs on its own. Your job is timing.
- **Jump** over ovens and stuck knives. **Grab corn** for points — golden corn rides the
  top of a jump arc and is worth 50.
- Every hit costs a life **and** lets the farmer close in. Three hits, or the farmer
  catching up, and you are Thanksgiving dinner.
- Reach **1000 m** and you escape. There is a best score to beat, kept in the browser.

## Controls

| Key / gesture | Action |
| --- | --- |
| Space / ↑ / click | Jump (also starts and restarts the game) |
| ↓ in mid-air | Slam down fast to time a landing |
| P or Esc | Pause / resume |
| M | Mute / unmute the sound effects |
| Enter | Start / restart |

Sound is synthesized with WebAudio — no audio files, no network requests. The game is
static files under `game/` and plays offline in a desktop browser.

## Screenshots

Open `game/index.html` with a static server and visit:

- `?scene=title` — the title screen
- `?scene=play` — a run in full flight, HUD and all
- `?scene=end` — the escape screen
- `?scene=caught` — the caught screen

`?seed=N` fixes the run's random pattern, so a scene always looks the same.
