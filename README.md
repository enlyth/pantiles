# The Pantiles

A first-person Three.js reconstruction of the outdoor promenade in Royal Tunbridge Wells, Kent.

## Run it

[Download the standalone preview from GitHub Releases](https://github.com/enlyth/pantiles/releases). Save **Pantiles.html** from the latest preview’s assets and open it locally. The main branch can include newer work.

Clone the private repository on a computer signed in to GitHub. Use Node.js 22.12 or newer, npm and a browser with hardware-accelerated WebGL 2.

```sh
git clone https://github.com/enlyth/pantiles.git
cd pantiles
npm ci
npm run dev
```

Open [127.0.0.1:5190](http://127.0.0.1:5190/) or the address Vite prints. On a later visit, use `git pull --ff-only` to get updates. All runtime assets are included.

For a standalone file, run `npm run portable`, then open **release/The Pantiles.html** in your browser. Once built it runs entirely offline.

![Looking down the Lower Walk past the Pantiles Clock](data/views/entrance.jpg)

## Explore

- **Click once** in the scene for first-person mouse look. Move the mouse freely to turn. **Esc** releases the cursor and stops any guided walk. **Space** toggles mouse capture.
- Walk with **W A S D** and hold **Shift** to sprint. The arrow keys also move and turn.
- Aim the central dot at the paving and press **E** or click to walk there. With the cursor free, use **Shift + click** on the ground.
- Press **M** for the map. Choose **Walk to** and select **Sussex Arms** for a guided walk via Coach and Horses Passage. **Jump to** takes you straight to any landmark or open point. The orange marker shows your position and bearing.
- **H** opens pace, sensitivity, graphics, walking motion and reset controls. Set walking motion to zero or enable Reduce motion for a steady view. **L** cycles daylight, golden hour, dusk and after rain. Scroll or use + and − to zoom, then **R** to level and reset the lens. **F** switches fullscreen where supported. **U** hides or restores the interface.
- Select **Performance** under **H** for smaller textures, lighter shadows and a lower drawing resolution. **Adaptive** selects the smaller textures on phones and low-memory devices.
- On touchscreens use the left stick, swipe to look, pinch to zoom and tap the ground to walk.

The opening viewpoint looks southwest along the Lower Walk. The steps on the right lead up to the clock. Continue under the colonnade toward the bandstand and use its southwest side steps to climb onto the deck. The Chalybeate Spring is by the Bath House at the opposite end.

[Coach and Horses Passage](data/views/passage.jpg) · [The Sussex Arms at dusk](data/views/sussex.jpg) · [Bandstand](data/views/bandstand.jpg) · [Bath House](data/views/bath.jpg) · [Clock](data/views/clock.jpg) · [Colonnade](data/views/arcade.jpg)

## Scope and accuracy

The outdoor route includes both walks, the bandstand deck, Fish Market, Bath Square, Coach and Horses Passage, Sussex Mews, the covered terrace at the Sussex Arms, the return via Linden Park Road and connecting lanes within the precinct. The surrounding roads, church and buildings form the backdrop. The walk ends where the precinct meets the surrounding streets. Shop windows have shallow displays and photographic scenery. Buildings have no navigable interiors.

This is an artistic reconstruction. The terrace alignments, height changes and major landmarks follow mapped geometry and survey samples. The model uses estimated dimensions for individual bays, stepped surfaces, signs, furnishings and roof details. Some tenants and signs come from different years. The trees depict summer foliage. There are no people. The result is unsuitable for measuring the site or assessing access.

## Reference material

- [Passage, surveyed levels and the western loop](data/passage/README.md) · [Sussex Arms survey](data/sussex/README.md) · [Coach house](data/passage/coach.md) · [Church and Nevill Street](data/geo/church.md) · [Tree survey and botanical modelling](data/trees/README.md) · [Taproom photographs](https://camra.org.uk/pubs/mad-dog-brewery-taproom-tunbridge-wells-128454)
- [Search the local visual studies](data/refs/gallery.html). There are 176 source images, including 31 architectural views, 110 streetscape records and 35 studies of the Bath House and spring. Each entry links to its own source and reuse terms. The original images are for local reference. Run `python3 scripts/references.py` to populate the local gallery after cloning.
- [Site plan](data/geo/plan.png), [terrain](data/geo/ground.png), [first-return LiDAR](data/geo/surface.png), [survey and coordinate notes](data/geo/README.md) and [building data](public/geo/pantiles.json). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Elevations © Environment Agency copyright and/or database right 2022, Open Government Licence v3.0.
- [2026 estate directory](https://thepantiles.com/wp-content/uploads/2026/05/The-Pantiles-Store-Directory.pdf) for the shop sequence and named passages.
- [Historic building assessment for numbers 62–64](https://docs.planning.org.uk/20210722/238/QVS5SOTYFS100/oj288wc6al75ynnl.pdf), [colonnade repairs](https://docs.planning.org.uk/20260518/238/TEQ76PTYFGM00/en420afrc9ru815c.pdf) and [bandstand site photographs and plan](https://docs.planning.org.uk/20251024/238/T46EWYTYJ6W00/gyjo880ro5f95jgf.pdf).
- [Architecture notes](data/architecture/README.md), [street furniture notes](data/furniture/README.md) and [runtime asset credits](public/CREDITS.txt). Material scans, the sky and the illustrative interiors come from [Poly Haven](https://polyhaven.com/license) under CC0. The lime and ginkgo foliage uses an [original texture atlas](data/trees/make-foliage.mjs). Three.js is provided under its [MIT licence](public/THREE-LICENSE.txt).

## Build and verification

The project was built with Node.js 22 and npm. A fresh checkout needs `npm ci`. The survey files and rendered textures are already prepared.

| Command | Result |
| --- | --- |
| `npm run dev` | Start Vite on the loopback address, normally port 5190 |
| `npm run build` | Create the static site in `dist/` for HTTP hosting |
| `npm run portable` | Rebuild the site and embed its assets in `release/The Pantiles.html` |
| `npx playwright install chromium firefox webkit` | Install the browser engines for the test scripts |
| `npm test` | Build and check 18 routes, the map, keyboard and pointer input, reset, and emulated touch controls |
| `node scripts/clearance.mjs --strict` | Probe the walkable area every 5 cm for geometry and headroom problems |
| `node scripts/visibility.mjs` | Compare rendered views with hidden scenery enabled and disabled |
| `node scripts/windows.mjs` | Check individual upper panes for depth flicker out to 175 metres |
| `node scripts/routes.mjs` | Check the full walking circuit and 45 routes, including the pub threshold |
| `node scripts/walkthrough.mjs` | With the dev server running, follow the route to the Sussex Arms in the browser |
| `node scripts/engines.mjs` | Check walking and lighting changes in Firefox and WebKit |
| `python3 scripts/references.py` | Recreate missing local study copies from Wikimedia Commons and rebuild the gallery |

To test the offline document directly on macOS or Linux, run the following after `npm run portable`.

```sh
URL="file://$PWD/release/The%20Pantiles.html" node scripts/test.mjs
URL="file://$PWD/release/The%20Pantiles.html" node scripts/engines.mjs
```

The rendering code groups static meshes by section and material and instances repeated geometry. The window reflections use 28 local panoramic captures per lighting condition. Each reflected ray is projected onto its street or courtyard before lookup. A 3D texture holds indirect light and visibility for the sky, two solar positions and warm lamps. Directional shadows, a depth-based ambient occlusion pass, a small exposure adjustment in the passage and filtered glow around bright sources complete the lighting. After rain, the weathered paving collects water according to surface relief and exposure to the sky. Navigation derives its occupancy grid from the same collision shapes that constrain keyboard and touch movement.

Most placements are in [world.js](src/world.js), terrace and navigation logic in [ground.js](src/ground.js), and camera and input in [main.js](src/main.js). The survey export has its own [rebuild instructions](data/geo/README.md).
