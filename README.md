# Low Gear

A 3D downhill driving game for the browser. Dodge traffic, roadworks, signs and boulders, with live crash physics and per-part damage. High, Auto and Low run on three.js; Ultra runs on **Tachyon**, its own web engine.

Four maps join end to end: The Long Hill, The Deep, Above the Clouds and Outer Space, with five zones each. Your car changes live as you cross: wheels, submarine, jet, rocket.

Max out every upgrade to evolve into the next of seven cars.

Play with touch or the arrow keys.

## Graphics settings

- **Auto, High, Low**: the original low-poly look.
- **Ultra**: the same roads and drivers, made realistic. It has its own cars, trees and ground, physically based lighting, real reflections, soft shadows, photographed skies, film-style motion blur, tyre and suspension physics, a gearbox, finer crash physics and its own sound. It loads only when you choose it, and it lowers its drawing resolution by itself to stay smooth.

## How it is built

| File | What it does |
| --- | --- |
| `classic/` | High, Auto and Low: the original game on three.js |
| `tachyon.js` | The Tachyon engine (1.1, WebGL 2 backend) |
| `stage.js`, `shaders.js` | Scene and materials on Tachyon, used while Ultra loads |
| `ultra.js`, `ultra-glsl.js`, `ultra-data.js`, `ultra/` | The Ultra renderer, its shaders, materials, models and pictures |
| `real.js`, `ultra-sound.js` | Ultra driving physics and Ultra sound |
| `game.js`, `world.js`, `crash.js`, `traffic.js` | The game, the hill, the crash simulation and the drivers |

## Run it locally

No build step. Serve the folder with any static server, for example `python3 -m http.server`, then open the address it prints.

## Credits

- Models made in Blender with Higgsfield.
- Ground, bark, rock and road pictures and the photographed skies are from [Poly Haven](https://polyhaven.com) (CC0).
- The original look keeps the lighting formulas of three.js (MIT licence).
