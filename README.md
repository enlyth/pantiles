# The Pantiles

A first-person Three.js reconstruction of the promenade, connecting streets, pubs and shops in Royal Tunbridge Wells, Kent.

## Run it

[Open The Pantiles in your browser](https://pantiles.enlyth.com/). The [production workflow](.github/workflows/deploy.yml) deploys each push to `main`. See [deployment notes](deployment/README.md) for server setup and recovery.

[Download the standalone preview from GitHub Releases](https://github.com/enlyth/pantiles/releases). Save **Pantiles.html** from the latest preview’s assets and open it locally. The main branch can include newer work.

Clone the private repository on a computer signed in to GitHub. Use Node.js 22.12 or newer, npm and a browser with hardware-accelerated WebGL 2.

```sh
git clone https://github.com/enlyth/pantiles.git
cd pantiles
npm ci
npm run dev
```

Open [127.0.0.1:5190](http://127.0.0.1:5190/) or the address Vite prints. On a later visit, use `git pull --ff-only` to get updates. All runtime assets are included.

For a standalone file, run `npm run portable`, then open **release/The Pantiles.html** in your browser. The walk runs offline. Live mode contacts Open-Meteo for weather when connected.

![Looking down the Lower Walk past the Pantiles Clock](data/views/entrance.jpg)

## Time and weather

Open **Light & weather** and select **Live** in both columns to follow Tunbridge Wells. Each column works independently. Try **Night** with **Rain**, or keep **Time of day** live while you choose **Clear**, **Cloudy**, **Rain**, **Snow** or **Fog**. The green badge shows the time or temperature for the live settings. New visitors start in clear daylight. The browser remembers both choices.

The public clocks show London time in every mode. Live time also updates sunlight and shadows each minute, accounting for the date and the [survey orientation](scripts/geo.py). It uses the [US Naval Observatory solar equations](https://aa.usno.navy.mil/faq/sun_approx) and the browser’s Europe/London time zone for GMT and BST. Sky panoramas, bounced light and reflections use the closest existing lighting sets. The moon is decorative.

With live weather selected, [Open-Meteo](https://open-meteo.com/en/docs) supplies modelled conditions at the promenade, refreshed every 15 minutes. Only the town coordinates are requested. Clouds, fog, wind, wet paving and falling rain or snow respond to the report. **Reduce motion** hides falling precipitation. If the service is unavailable, the walk uses the last report for up to an hour, then uses clear skies at the selected time. Weather data © [Open-Meteo](https://open-meteo.com/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), adapted for the scene.

In live time, crowds, conversations, music and shop lighting follow [simulated hours](src/townHours.js), with earlier café openings and later weekend evenings. These schedules do not describe actual trading hours or attendance. Rooms remain accessible after closing.

## Explore

Turn on **Explore alone** at the bottom of **Light & weather** for a quiet walk in Live or any manual preset. The streets, cafés and bandstand empty and the conversations and music fade out. Wildlife, street sounds and playable objects stay active. Your browser remembers this switch. Turn it off to restore your previous **Customers and pedestrians** setting and the usual band schedule.

Choose **Bandstand** on the map to hear the quartet. Watch the brush sweeps on the snare, the bassist shifting up the neck and the pianist rolling a chord. The tenor takes a break during the second chorus. The instruments follow the same [score](src/bandScore.js) as the music. Muting keeps the performance running and **Reduce motion** holds the players still. The [four rigged models](public/band/source.txt) come from Microsoft Rocketbox.

Look through the front window at **Hattons**, watch the regulars at the **Sussex Arms** counter or head upstairs to the audience at **The Grey Lady**. Customers chat over coffee, wine and pints in the pubs and cafés and on three terraces. Six pedestrians follow separate circuits, stopping to look in windows, check a watch or listen to the quartet. Their [models](src/cast.js) also come from Microsoft Rocketbox. Press **H** and clear **Customers and pedestrians** to hide these groups while keeping the band. **Reduce motion** holds the walkers and customers still.

Look down the Lower Walk and approach the pigeons on the brick paving. Listen for the flutter as they scatter, then watch where they land. The [ginger tabby](public/cat/source.txt) takes a turn along the café tables and can send the birds flying too. Stop nearby and watch for a glance in your direction. Up by the clock, a gust moves the lime trees and hanging signs together.

Press **L** to reach dusk or night. Look up over Ripples for a figure crossing a lit window. Other rooms have lamps going on and off or the flicker of a television. By the railings on Nevill Street or along Frant Road, listen for passing tyres and watch the headlights sweep over the brickwork. **Reduce motion** pauses the animals, wind and upstairs activity and removes moving traffic.

Listen near the outdoor tables or inside the Sussex Arms. The pub and café each have their own continuous conversations over a quieter background of voices. Try walking into Pantiles Cameras or Trevor Mottram in daylight to hear the door chime. These [street recordings](public/sounds/CREDITS.txt) follow the sound volume control and remain audible with music turned down.

Try **Rain** in Coach and Horses Passage. Under cover you can hear drops on the roof and runoff towards the openings. Step out and the rain on the paving comes forward. The trees add a rustle of heavier drops, and inside a pub you hear rain through the roof. The [five CC0 recordings](public/sounds/CREDITS.txt) load together on the first audible shower and work with **Reduce motion** and **Explore alone**. Run `python scripts/rainSounds.py <scratch-directory>` with FFmpeg, NumPy and SciPy to rebuild the loops.

The [pigeon rig](src/pigeonRig.js) adds a skeleton and articulated flight feathers to [Mint’s City Pigeon](https://mint.gg/free-3d-models/city-pigeon) (CC0). The packed mesh and texture are included. To regenerate them, download the original GLB and run `node scripts/pigeon.mjs path/to/city-pigeon.glb`.

- **Click once** in the scene for first-person mouse look. Move the mouse freely to turn. **Esc** releases the cursor and stops any guided walk. **Space** toggles mouse capture. If the browser refuses capture, drag to turn and click again to retry.
- Walk with **W A S D** and hold **Shift** to sprint. The arrow keys also move and turn.
- Aim the central dot at the paving and press **E** or click to walk there. With the cursor free, use **Shift + click** on the ground.
- Open **M → Activities** to find 27 things to try. Gold markers turn green as you go. Progress lasts until you reload. Repeated activities such as sitting on benches share one map entry.
- Aim at a nearby gold diamond and press **E** or click while in mouse look. With a free cursor or touchscreen you can select its label. To get up from a bench, walk or use **Stand up**.
- Try the drums and keys at The Grey Lady, request a sax solo at the bandstand or play the mug wall at Trevor Mottram. Outside, scatter birdseed, call the tabby to its food bowl, fold a parasol or toss a coin into the Chalybeate Spring.
- Print a postcard in the Pantiles Cameras window, then take it to the red Penfold pillar box. Each print gives you a different view. The latest print stays with you until you post it or reload the walk.
- Press **M** for the map. Use **Pubs & bars** or **Shops & cafés** to preview the rooms. Choose **Walk to** and select **Inside Sussex Arms** for a guided walk via Coach and Horses Passage and the glazed lobby. Select **Beer garden** from the bar to walk out of the rear room. **Jump to** takes you straight to any landmark or open point. The orange marker shows your position and bearing.
- **V** or the speaker button toggles sound. The first click, tap or key press enables browser audio unless you saved a muted volume. You can also tap the speaker first to start sound. Under **H**, adjust the overall volume and music level separately. Set the music to zero to keep just the footsteps and surroundings.
- **H** opens pace, sensitivity, graphics, walking motion and reset controls. Set walking motion to zero or enable Reduce motion for a steady view. **L** cycles daylight, golden hour, dusk and night while keeping the selected weather. Scroll or use + and − to zoom, then **R** to level and reset the lens. **F** switches fullscreen where supported. **U** hides or restores the interface.
- **High FPS** and **Turbo** use the same fixed drawing resolution as **High detail** (up to 5.2 million pixels and 2× device scale). High FPS simplifies distant objects, uses lighter edge smoothing and contact shading, and skips reflections on wet paving. Fine railings and branches can shimmer more during turns.
- **Turbo** is the default for new visits and **Restore defaults**. Previously saved rendering choices are preserved. Turbo draws the street from the current camera every frame. On devices with multi-draw support, it also skips hidden sections within groups of repeated objects. It uses the same shading and resolution as High FPS.
- Select **Performance** under **H** to lower drawing resolution, shadow size and detail distances. Reload once to load simpler trees, smaller artwork and, on the hosted site, smaller room lighting and reflections. Reload after returning to **Adaptive** or **High detail** to restore the full desktop assets. Phones always use the smaller scene. **High detail** still increases their drawing resolution.
- On touchscreens use the left stick to walk. Push towards the rim to ease into a run. The gold ring shows how far into the run you are. Swipe to look, pinch to zoom and tap the ground to walk.
- The fullscreen button uses the browser’s fullscreen mode when available. On phones without it, the same button hides the toolbar and compass while keeping the stick and a button to restore the controls. On iPhone, choose **Share → Add to Home Screen**, enable **Open as Web App** if offered, then launch from the Home Screen to hide Safari’s toolbars.

The walk opens at **Nevill Street** (pin 27), facing into The Pantiles. Walk between And So To Bed and Imperial Pharmacy into Bath Square, then follow the Lower Walk to the steps up to the clock. Continue under the colonnade toward the bandstand and use its southwest side steps to climb onto the deck. On the map, choose **Polar Dance** for a view of the bear and dancer from the Upper Walk. The steps beside the bandstand connect to the road below. The Chalybeate Spring is by the Bath House at the opposite end.

[Market Street](data/views/market.jpg) · [Inside the Sussex Arms](data/views/bar.jpg) · [Coach and Horses Passage](data/views/passage.jpg) · [The Sussex Arms at dusk](data/views/sussex.jpg) · [Bandstand](data/views/bandstand.jpg) · [Bath House](data/views/bath.jpg) · [Clock](data/views/clock.jpg) · [Colonnade](data/views/arcade.jpg)

## Scope and accuracy

The outdoor route includes both walks, the bandstand deck, Fish Market, Bath Square, Pink Alley, Market Street beside Catherine Hills, the approach to Nevill Street, Coach and Horses Passage, Sussex Mews, both pub terraces, the raised approach to the Old Auction House and a return via Linden Park Road. Gates, planting and street furniture close off the unfinished streets beyond the precinct. The [railings by the Potteries](data/geo/swan.md) mark the end of the walk. The railings and [parked vehicles](data/geo/vehicles.md) on Lower Walk and by the Old Auction House are illustrative.

At the Sussex Arms, climb the five shallow steps by the string lights or take the ramp alongside them. As you enter, the two red sofas are tucked into the corner on your right. To find the WC stairs, turn right just past the bar, follow the short wall and turn right again. You can walk down to the door and back. To reach the parlour, go through the opening by the clock. Look for the gig flyers above the basement stairs. The garden door leads down to the picnic tables. The [reference photographs and construction notes](data/sussex/interior.md) explain the estimated room layout and furniture. A rope closes off the Forum Basement stairs in the parlour. The green side door to the lane, upper floor and staff areas stay closed. The white PRIVATE door beside the pub has its own [five steps and landing](data/architecture/exchangeSteps.md).

In the Fish Market, the [Duke of York and Sankey’s](data/architecture/dukeRooms.md) have separate public rooms. Enter the Duke through its corner doors, walk along the oak bar and return to the benches through the door by the steps. At Sankey’s the customer aisle wraps around the oyster bar. The [Mad Dog Taproom](data/architecture/taproom.md), formerly The Pantiles Tap, is down on the sunken terrace opposite the Corn Exchange. Go forward and left past the window shelf to reach the snug. On the right, the angled bar leads towards the brick fireplace.

At 70–72 The Pantiles, look through the window of La Casa Vecchia on the left. In the walk, the door beside the gig posters on the right leads upstairs to [The Grey Lady](data/architecture/lounge.md), with its small stage, tables and bar. Continue east along the Upper Walk to [Odey’s](data/architecture/odey.md) at No. 48. Its coffee counter and cake case are on the right as you come in.

The central door at No. 44 opens into [The Ragged Trousers](data/architecture/ragged.md). Go between the tables to the dark timber bar and the view of the little yard. At [The Wine Rooms](data/architecture/wine.md), No. 40, go in through the left door, past the chandelier and along the bottle racks to the rear tables.

At [Charlotte’s](data/architecture/charlotte.md) below the clock, follow the tiled floor past the red bar. Six steps lead up to the Indigo Room. The passage along the banquette on the right stays on the lower level and leads to the Eden Table. [Framptons](data/architecture/framptons.md) is inside the former bank. The angled entrance beside the Nevill Street gates leads to a bar made of salvaged doors. Follow the stairs beyond the pumps, turn on the half landing and climb the second flight to the closed dining-room door.

Walk into [Trevor Mottram](data/architecture/mottram.md) through the open door at No. 37. Follow the aisle past the till and up the short flight to the mug room. Beyond it, two steps descend to the double bow windows at No. 33. Across the walk, [Pantiles Cameras](data/architecture/cameras.md) at No. 22 has a recessed entrance, sales cabinets, printing desk and a small passport portrait corner. At [Hattons](data/architecture/hattons.md) at No. 38, go through the central door and along the tables to the cake counter and the pantry shelves. All three appear as map destinations. The back doors stay closed. [Other furnished shops](data/architecture/shopRooms.md) are visible from outside.

Footsteps change with the surface. The birds, foliage, water, traffic, footsteps and fire use [CC0 recordings](public/CREDITS.txt) from other locations. The bandstand and bars play quiet [original instrumental music](src/music.js). On the Upper Walk, listen for a swinging tenor sax over keys, upright bass and brushed drums. Upstairs at The Grey Lady the band plays a waltz. The music falls away as you go upstairs at Framptons or downstairs at the Sussex Arms.

This is an artistic reconstruction. The terrace alignments, height changes and major landmarks follow mapped geometry and survey samples. The model uses estimated dimensions for individual bays, stepped surfaces, signs, furnishings and roof details. Some tenants and signs come from different years. The trees depict summer foliage. The result is unsuitable for measuring the site or assessing access.

## Reference material

- [Passage, surveyed levels and the western loop](data/passage/README.md) · [Sussex Arms survey](data/sussex/README.md) · [Coach house](data/passage/coach.md) · [Church and Nevill Street](data/geo/church.md) · [Tree survey and botanical modelling](data/trees/README.md) · [Taproom photographs](https://camra.org.uk/pubs/mad-dog-brewery-taproom-tunbridge-wells-128454)
- [Duke of York](data/furniture/duke.md) · [Old Auction House](data/geo/auction.md) · [Pink Alley](data/geo/pink.md) · [Swan Passage](data/geo/swan.md) · [Frant Road](data/passage/frant.md)
- [Search the local visual studies](data/refs/gallery.html). There are 176 source images, including 31 architectural views, 110 streetscape records and 35 studies of the Bath House and spring. Each entry links to its own source and reuse terms. The original images are for local reference. Run `python3 scripts/references.py` to populate the local gallery after cloning.
- [Site plan](data/geo/plan.png), [terrain](data/geo/ground.png), [first-return LiDAR](data/geo/surface.png), [survey and coordinate notes](data/geo/README.md) and [building data](public/geo/pantiles.json). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Elevations © Environment Agency copyright and/or database right 2018 and 2022, Open Government Licence v3.0.
- [2026 estate directory](https://thepantiles.com/wp-content/uploads/2026/05/The-Pantiles-Store-Directory.pdf) for the shop sequence and named passages.
- [Historic building assessment for numbers 62–64](https://docs.planning.org.uk/20210722/238/QVS5SOTYFS100/oj288wc6al75ynnl.pdf), [colonnade repairs](https://docs.planning.org.uk/20260518/238/TEQ76PTYFGM00/en420afrc9ru815c.pdf) and [bandstand site photographs and plan](https://docs.planning.org.uk/20251024/238/T46EWYTYJ6W00/gyjo880ro5f95jgf.pdf).
- [Architecture notes](data/architecture/README.md), [street furniture notes](data/furniture/README.md) and [runtime asset credits](public/CREDITS.txt). Material scans, the sky and the illustrative interiors come from [Poly Haven](https://polyhaven.com/license) under CC0. The lime and ginkgo foliage uses an [original texture atlas](data/trees/make-foliage.mjs). Three.js is provided under its [MIT licence](public/THREE-LICENSE.txt).

## Build and verification

The project was built with Node.js 22 and npm. A fresh checkout needs `npm ci`. The survey files and rendered textures are already prepared.

| Command | Result |
| --- | --- |
| `npm run dev` | Start Vite on the loopback address, normally port 5190 |
| `npm run build` | Create the static site in `dist/` for HTTP hosting |
| `npm run portable` | Build a self-contained copy directly from the source and embed its assets in `release/The Pantiles.html` |
| `npx playwright install chromium firefox webkit` | Install the browser engines for the test scripts |
| `npm test` | Check corner sliding, build, then exercise the routes, the map, mouse look, keyboard movement into the shops and bars, reset and emulated touch controls |
| `node scripts/clearance.mjs --strict --all` | Probe the walkable area every 5 cm for geometry and headroom problems |
| `node scripts/edges.mjs` | Check whether the ground below the model shows through from street level. Use `EXTRA=2000` to include random positions |
| `node scripts/visibility.mjs` | Compare the same views with culling on and off. Use `INDOORS=1 LIGHT=night COUNT=700` for the rooms at night |
| `node scripts/geometry.mjs` | Count visible triangles and submissions from the street, stairs and public rooms |
| `CHECK_BATCHING=1 node scripts/compare.mjs` | Compare the multi-draw and ordinary WebGL paths at the pixel level in Chromium |
| `CHECK_TEXTURES=1 CHECK_WORKERS=1 node scripts/compare.mjs` | Compare predecoded images and background lighting against the fallback. Add `QUALITY_FROM=high QUALITY=low` to check the same views after reducing quality |
| `node scripts/context.mjs` | Force the graphics context to restart, check that the camera stays put and compare the recovered shadows and textures |
| `node scripts/resize.mjs` | Resize during loading and while zoomed, then check the camera projection and drawing buffer. Set `ENGINE=firefox` or `ENGINE=webkit` to change browsers. |
| `node scripts/relight.mjs` | Measure frame delays while switching skies and check rapid changes of light. Set `FALLBACK=1` to run without workers |
| `node scripts/idle.mjs` | Check that stationary views stop rendering, visible animations continue and keyboard input wakes the camera |
| `node scripts/benchmark.mjs` | Time completed frames across 14 pans at a fixed drawing resolution. Use `REFERENCE=/path/to/old/dist` to alternate builds |
| `node scripts/walk-fps.mjs` | Measure four walks and four full turns with animation and audio active on the dev server. Log each frame to `screenshots/walk-fps.json`. Set `REPS=2` for first and repeat visits or override `W`, `H`, `QUALITY`, `LIGHT` and `OUT`. Compare `QUALITY=high`, `fast` and `turbo` at the same size. Set `UNCAPPED=1` for throughput without the normal display limit |
| `node scripts/startup.mjs` | Measure loading through the first completed frame using fresh browser contexts |
| `node scripts/firstVisit.mjs` | Compare the first and second turns and passage walks. Count shader programs, textures and geometries created during each trip |
| `node scripts/windows.mjs` | Check individual upper panes for depth flicker out to 175 metres |
| `node scripts/shimmer.mjs` | Measure luminance variation and retained edge detail during a slow camera pan |
| `node scripts/motion.mjs` | Compare moving frames, stops and jumps to a fresh frame at the same viewpoint |
| `node scripts/seams.mjs` | Identify the overlapping meshes and their local coordinates after a depth scan |
| `node scripts/live.mjs` | Check UK summer time, solar direction, weather, cached and missing data, and leaving Live after a production build. Set `PHONE=1` for a mobile viewport |
| `node scripts/touch.mjs` | Check first-tap audio, saved mute, fullscreen and variable stick speed on an emulated phone after building |
| `node scripts/parasols.mjs` | Fold and reopen two white parasols independently, including with reduced motion |
| `node scripts/stairs.mjs` | Walk both ways on each flight and ramp. Compare the floor height with the visible treads and check clearance overhead |
| `node scripts/props.mjs --strict` | Check pavement furniture, feet on slopes, canopy spacing and overlaps with buildings |
| `SAVE=1 node scripts/flicker.mjs` | Vary the depth range without moving the camera, highlighting unstable surfaces. Repeat with `FALLBACK=1` for logarithmic depth |
| `node scripts/routes.mjs` | Check 258 walks including the full circuit, both directions through the pub and the eastern passages |
| `node scripts/interior.mjs` | Walk 7,560 combinations of shop and pub routes, frame rates and speeds, checking body and head clearance |
| `node scripts/collision.mjs` | Sprint at walls and around furniture at varying frame rates |
| `node scripts/reload.mjs` | Verify that a dev server update rebuilds collision shapes and pathfinding together |
| `node scripts/audio.mjs` | Check audio output, muting, footfalls, chatter, wingbeats, rain under cover and in the open, the Sussex stairwell and the upstairs music in Chromium. Repeat with `ENGINE=firefox` and `ENGINE=webkit` |
| `node scripts/walkthrough.mjs` | With Vite running, walk into the Sussex Arms on screen. Use `FROM="Inside Sussex Arms" TO="Beer garden"` for the exit |
| `node scripts/engines.mjs` | Check walking and lighting changes in Firefox and WebKit |
| `python3 scripts/references.py` | Recreate missing local study copies from Wikimedia Commons and rebuild the gallery |

To test the offline document directly on macOS or Linux, run the following after `npm run portable`.

```sh
URL="file://$PWD/release/The%20Pantiles.html" node scripts/test.mjs
URL="file://$PWD/release/The%20Pantiles.html" node scripts/engines.mjs
```

With clip control and multisampled floating point depth, the renderer uses reversed depth to preserve thin details at a distance. Other devices use logarithmic depth. During motion, a depth-aware filter reprojects the previous view, clamps its colour against the current neighbourhood and rejects stale samples at occluding edges. A jump or change of light clears the accumulated image.

The renderer groups static meshes by section and material and instances repeated geometry. It checks views through glazing and doorways in both directions. When the browser supports `WEBGL_multi_draw`, sections of one material share a submission. Other browsers draw ordinary meshes and trim hidden triangles at the ends of their index buffers. Sun shadows and panoramic captures keep the whole scene. Still views can rest once the image and exposure have settled. Visible leaves, water, flames and reflected movement keep their animation.

The outer terraces and background trees load from prebuilt geometry. The detailed buildings, navigation, moving cast and street furniture still use their original builders. Performance also loads a smaller mesh for each surveyed street tree. If the geometry files are missing, the browser uses the generators. Adaptive progressively substitutes flat leaf sprays for curved ones at a distance and keeps the full canopy close to the viewer.

Before the walk starts, the renderer compiles the materials. On desktop it also draws a small offscreen frame with the streets, interiors and moving objects visible. This prepares the drifting leaves, passing traffic and characters before they first enter the view.

The meshes that the scene code waits for are requested together, before any of it runs. Add new ones to [preload.js](src/preload.js), since modules with a top-level `await` otherwise load one after another. On capable browsers, workers unpack the lighting grids and tile the reflection panoramas while the main thread builds the scene. Changing the time of day cancels stale requests. During startup the browser can decode full-size textures in parallel and release temporary bitmaps after their first upload. If the browser resets its graphics context, the walk pauses and redraws in place with a fresh shadow map.

For the hosted walk, [the Vite plugin](scripts/mobile.mjs) builds phone assets under `dist/assets/mobile/` and serves them on demand during development. It averages each room’s lighting at 25 cm intervals, keeps the two lighting layers separate and reduces reflection views to 256 × 128. Phones and desktop Performance draw large signs and artwork directly at half resolution. Desktop Performance uses the smaller lighting grids and reflection views on the next load. The standalone HTML still embeds the original asset set. The plugin also repacks the light grids, skies and character models for transfer without changing a sample. The loaders accept both forms, so the files in `public/` stay as they were made.

The material shader looks up the local room and its exact wall and ceiling planes. A baked street grid selects a column of reflection probes at 6.25 cm intervals, with separate heights for stacked floors. The window reflections use 88 local panoramic captures per lighting condition. Each reflected ray is projected onto its street or courtyard before lookup. A half-metre grid stores indirect light and visibility for the sky, two solar positions and warm lamps. Finer 12.5 cm grids add directional lighting and near-surface occlusion inside the pubs and shops. The browser unpacks losslessly compressed samples into 3D textures. The interior volumes share one texture for both light and direction. Upper sashes project the view through the glass into shallow rooms with separate blinds, fixtures and back walls. The mirror above the fire renders the room from the reflected eye position. Directional shadows, a depth-based ambient occlusion pass, a small exposure adjustment in the passage and filtered glow around bright sources complete the lighting.

At night a [moonlit sky](https://polyhaven.com/a/qwantani_moonrise_puresky), cooler shadows, pools of light from the lanterns and the glow behind the glass replace the sun. Birds fall silent and distant traffic recedes. In rain and snow, the paving collects water according to surface relief and exposure to the sky. The same [roof map](src/shelter.js) controls falling precipitation, wet paving and footsteps. In Coach and Horses Passage, the two tunnels and the slanted return provide cover while the alley between them stays open to the sky.

Navigation derives its occupancy grid from the same collision shapes that constrain keyboard and touch movement. Manual movement sweeps a disc along the requested step and preserves motion parallel to the walls at each contact.

Five brick scans use [parallax occlusion mapping](src/brickwork.js) nearby. The diffuse and normal textures follow the same displaced coordinates as the packed occlusion, height and roughness maps. The relief fades to normal mapping at distance. Run `node scripts/brickwork.mjs` with curl, ffmpeg and cwebp to regenerate the packed files from the [Poly Haven](https://polyhaven.com/textures/brick) scans listed in the credits.

Most placements are in [world.js](src/world.js), terrace and navigation logic in [ground.js](src/ground.js), and camera and input in [main.js](src/main.js). The survey export has its own [rebuild instructions](data/geo/README.md).

### Rebuilding the light and reflection data

Run `node scripts/static.mjs` after changes to the outer terraces, background trees, tree survey or their geometry format. Use `node scripts/static.mjs --check` to compare the packaged geometry against a fresh generation without writing files. Running without the flag regenerates the two tree packs under `public/trees` and `public/architecture/terraces.bin` using Chromium and Vite. After changes to reflection boundaries run `node scripts/lighting/districts.mjs`. The lighting check verifies the baked lookup against the source rules.

The game loads the files already under `public/lighting`. After editing geometry, run the following from the repository root to regenerate the lighting. This optional step needs Playwright Chromium, a C++17 compiler and Embree 4 headers and libraries on your compiler's search path.

```sh
work=$(mktemp -d)
c++ -O3 -std=c++17 scripts/lighting/bake.cpp -lembree4 -o "$work/bake"
node scripts/lighting/export.mjs "$work/scene.bin"
SAMPLES=256 node scripts/lighting/fields.mjs "$work/bake" "$work/scene.bin"
node scripts/lighting/check.mjs
node scripts/lighting/glass.mjs
```

The last command captures panoramas using the street and interior lighting grids. Run it again when changing the list of probe positions in [glass.js](src/glass.js).

To refresh the map images, run `npm run build` and `node scripts/previews.mjs`. The following build will include the new images.
