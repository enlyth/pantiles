# Mad Dog Brewery Taproom

The cellar below the former Gloster Tavern has an entrance on the
sunken terrace at 39–41 The Pantiles. The model depicts the Mad Dog
tenancy, which followed the Pantiles Tap in November 2025.

## Visual sources

- [CAMRA venue record and May 2026 photographs](https://camra.org.uk/pubs/mad-dog-brewery-taproom-tunbridge-wells-128454) establish the location, change of operator, open dark double doors, iron canopy, enamel sign, beer board, brushed bar top and blue lighting.
- [Paul Bailey’s January 2026 visit](https://baileysbeerblog.blogspot.com/2026/01/pre-loading-in-tunbridge-wells-prior-to.html) shows the four beer menus, wall-mounted faucets, drip tray, spirit bottles and the separate snug. The snug has quarry tiles, painted blockwork, pine panelling, books, fairy lights, two different sofas, patterned cushions and a low table.
- [The 2014 opening photographs](https://baileysbeerblog.blogspot.com/2014/11/new-kid-on-block.html) show the older masonry behind the bar and the little top-hatted skull. I retained that detail on the mantel as a nod to the previous tenancy.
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
above the tiles. The main room and snug share this level. The clear passage
runs between the bar and the party wall at the back of Trevor Mottram.
The serving area and the private door stay closed to visitors.

The cellar occupies roughly x 2.72–13.81, z 10.8–16.37, with a chamfered
entrance and a small return beside the terrace windows. Public routes pass
through (3.35, 15.37), (5.20, 13.64), (6.67, 12.05) and (10.03, 12.10).
The floor query and acoustic transition are in `src/tapFloor.js`. The room
shell, furnishing, menu illustrations, counter and surfaces use separate
modules so the height and audio queries remain independent of Three.js.
