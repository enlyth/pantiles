# Mad Dog Brewery Taproom

The cellar below the former Gloster Tavern has an entrance on the
sunken terrace at 39–41 The Pantiles. The model depicts the Mad Dog
tenancy, which followed the Pantiles Tap in November 2025.

## Plan and reference photographs

From the terrace, walk through the angled doors. The fridge faces the
entrance. Bear left past the window shelf to reach the book-lined snug
shown in `5.jpg`. Turn right for the main room. The counter angles away
towards the far pier. The taps follow the straight stone wall behind it.
The aisle runs between the bar stools and the benches to a brick hearth.

The supplied `maddog` photographs 1–8 guided the current finishes
and furniture. The reverse view in `2.jpg` ties the window seats to the
entrance. The view along the bar in `6.jpg` shows the tap wall, a blue
strip under the metal edge, a black shirt and the lit round sign by the
hearth. In `5.jpg` the red sofa faces the approach and a dark sofa sits
against the right wall. The older `_pantiles_tap.jpg` photographs informed
the positions of openings and masonry before the refit. None of the
supplied images is packaged with the walk.

## Further visual sources

- [CAMRA venue record and May 2026 photographs](https://camra.org.uk/pubs/mad-dog-brewery-taproom-tunbridge-wells-128454) establish the location, change of operator, open dark double doors, iron canopy, enamel sign, beer board, brushed bar top and blue lighting.
- [Paul Bailey’s January 2026 visit](https://baileysbeerblog.blogspot.com/2026/01/pre-loading-in-tunbridge-wells-prior-to.html) shows the four beer menus, wall-mounted faucets, drip tray, spirit bottles and the separate snug. The snug has quarry tiles, painted blockwork, pine panelling, books, fairy lights, two different sofas, patterned cushions and a low table.
- [The 2014 opening photographs](https://baileysbeerblog.blogspot.com/2014/11/new-kid-on-block.html) show the older masonry behind the bar.
- [Pubs Galore visitor accounts](https://www.pubsgalore.co.uk/pubreviews/82809/) help place the main bar and pew seating to the right, the brick fireplace, clock, fridge, high drinking shelf, stools, kegs and the short passage to the lounge.
- [Visitors’ drink photographs](https://untappd.com/v/mad-dog-brewery-tap/13745271) inform the pints, beer mats and tabletops.
- [Brewery venue page](https://maddogbrew.co.uk/tunbridge-wells-taproom) and [opening coverage](https://southeastbusiness.com/2025/11/25/tunbridge-wells-welcomes-mad-dog-brewery-co-taproom/) give additional context for the current operator.

The images served as visual references only. All lettering, badge illustrations,
tiles, painted blockwork and upholstery patterns are drawn at runtime. Wood,
brick and leather use the project's existing texture library. The photos do
not give a measured plan. Room proportions, exact furniture positions,
individual notices, tap rotation and some interior finishes are inferred.
Signs describe the modelled scene and do not represent a current drinks or
events listing.

## Walkable area

The existing Lower Walk steps and terrace lead through a 1.42 m masonry opening.
A pair of open doors flank the chamfer. The floor rises 18 mm from the terrace
to the tiles at −0.462 m in the project datum. The flat soffit is 2.416 m
above the tiles. The main room and snug share this level. The counter and
its timber returns close off the working area.

The main room occupies roughly x 2.72–13.81, z 10.8–16.37. The snug lies
behind the shop returns at x 0.4–4.47, z 6.91–10.42. Those dimensions and
the high window reveals opposite the counter are estimates. The two
lighting grids meet in the short passage. The [floor and audio
boundary](../../src/tapFloor.js), [room shell](../../src/tapRoom.js) and
[public routes](../../scripts/interior.mjs) share that plan.

Use `node scripts/shots.mjs tapgate taplobby tapcorridor tapsnug tapbar taphearth tapexit`
with the local dev server to review the two routes from the door.
