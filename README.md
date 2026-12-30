# Hydroplane — Ocean Grand Prix
A procedural 3D ocean racing game using vanilla JavaScript and Three.js. No build step, downloaded assets, backend, or bundler.

## Run
Serve the repository over HTTP (ES modules do not reliably run from file://):
python -m http.server 8000
Open http://localhost:8000, or publish the repository with GitHub Pages.

## Controls
- W / S: throttle / brake
- A / D: steer
- R: restart race
- M: mute audio

## Gameplay
Three laps against three AI hydroplanes. Pass through red-and-white checkpoint arches in sequence, launch from two course ramps, and avoid rocky islands. Position uses lap, checkpoint and distance to the next checkpoint.

## Modules
- src/ocean.js: shared five-component wave math, shader and CPU sampling.
- src/boat.js: procedural boat and buoyancy / planing physics.
- src/world.js: course, arches, islands, ramps and collision.
- src/ai.js: rival steering and race ranking.
- src/fx.js: bounded spray pool, wake and splash.
- src/audio.js: gesture-started Web Audio synthesis.
- src/hud.js: menus and race HUD.
- src/main.js: renderer, input, race state and camera.

Three.js is loaded from jsDelivr by the import map in index.html.
