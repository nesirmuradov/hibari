<p align="center">
  <img src="docs/logo.webp" alt="Letters from Hibari" width="300">
</p>

<p align="center">
  A cozy delivery game for the browser, set on a small chain of Japanese islands.
</p>

<p align="center">
  <b><a href="https://hibari.nesirmuradov.com">Play it in your browser</a></b>
</p>

<img src="docs/ride.gif" alt="Riding a red post scooter past cherry trees and a torii gate" width="100%">

You are Pip, 16, and you've come to the islands for the summer. The old postmaster's knees have given up, the post has been slow for years, and people have stopped writing. You start with a kick scooter and one letter.

- About 90 deliveries and favours, with a story you can finish in one sitting
- 17 vehicles, from a kick scooter to a rally car
- Trains and a ferry you can ride
- Every part of the map keeps its own season, with day, night and rain
- No enemies and no game over

<p align="center">
  <img src="docs/autumn.jpg" alt="A moped on a road past red and orange maples by the sea" width="49%">
  <img src="docs/city-night.jpg" alt="The city square at night, lit with lanterns" width="49%">
  <img src="docs/snow.jpg" alt="A small car in the snow by a shrine" width="49%">
  <img src="docs/lighthouse.jpg" alt="A kei truck at the lighthouse at dusk" width="49%">
</p>

## Run it

There's nothing to install. Download the code and open `index.html` in a desktop browser. The lettering comes from Google Fonts, so it looks right when you're online. The game is made for a computer with a keyboard; phones come later.

## Keys

| Key | What it does |
|---|---|
| Arrows, or W A S D | Ride and steer |
| Shift | Ride gently |
| E | Open a post box or the shed, or call the ferry |
| B | Your bag |
| M | The map. On a platform, it calls a train |
| G | Auto: your ride follows the trail by itself |
| Space | Honk |
| Esc | The menu, with every key |

N opens a note to the maker. In your own copy it only works if you run `python3 tools/serve.py 5310 ..` and open http://localhost:5310/hibari/.

## How it's made

Plain JavaScript, with no libraries and no build step. The game has its own small engine. It builds each model from simple shapes in code, turns it into voxels, and draws it as a pile of thin slices. The road, the trees, the towns and the people are all made this way.

| Where | What's there |
|---|---|
| `content.js` | Every word, job, person and price |
| `assets/plan.js` | The map |
| `assets/manifest.js`, `assets/japan.js` | The models |
| `src/stack/` | The engine |
| `src/world/` | The land, towns, seasons and camera |
| `src/systems/` | Deliveries, story, traffic, trains, ferry, sound and music |
| `tools/robot.js` | A robot that plays the whole game, to check that nobody gets stuck |

## The notes

I built this with Claude Code. The working notes are here too, almost as they were written, with a few private lines taken out:

- [CONTEXT.md](CONTEXT.md): the log of every prompt, decision and change
- [BRIEF.md](BRIEF.md): the plan for the game
- [VERSIONS.md](VERSIONS.md): what changed in each version
- [prompts/](prompts): the prompts to build it, step by step
- [design/](design): maps, plans, tests and mistakes

They give away the whole story, so play first. Some point to files that aren't in this copy.

## The music

The online game has recorded music. I've left those files out, so this copy plays the music I had before them, made by code.

## Licence

The code is under the [MIT licence](LICENSE), so you can use it, change it and share it.

The pictures, story, characters, name and logo aren't part of that. See [ASSETS.md](ASSETS.md).

Made by [Nesir Muradov](https://nesirmuradov.com).
