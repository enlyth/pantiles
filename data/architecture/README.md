# Building references

[The photographic index](locations.md) links 31 views of listed buildings and streetscape details retrieved for visual study. They are available via Wikimedia Commons and the [listed buildings inventory for Royal Tunbridge Wells](https://en.wikipedia.org/wiki/Listed_buildings_in_Royal_Tunbridge_Wells). The index pairs photographs with the corresponding Historic England records. Several numbers in the inventory reflect earlier numbering schemes. Compare the recorded name and adjoining units when locating a building. The photographs themselves are not included as game textures.

For shop identities, the [retail directory](https://thepantiles.com/eat-drink-shop/) and [estate directory](https://thepantiles.com/wp-content/uploads/2026/05/The-Pantiles-Store-Directory.pdf) are useful. Directory unit IDs do not necessarily correspond to postal addresses. The [heritage record](https://heritage.kent.gov.uk/Monument/MKE151) gives context on the Upper Walk. The street views on pages 3–4 of the [bandstand management plan](https://docs.planning.org.uk/20251024/238/T46EWYTYJ6W00/gyjo880ro5f95jgf.pdf) show the Royal Victoria façade and the buildings opposite it.

## Spring 2026 street views

The supplied April and May views locate the doors, balcony, crown and dark sash surrounds of Royal Victoria House along the full frontage. The crest is a simplified relief. The photo facing the taproom locates two dormers, chimneys, a brick bay, a screened terrace and the side window of Peter Jenner. The western arcade starts beside the tile-hung restaurant. The Nevill Street view shows the glazed return opposite Framptons. Temporary scaffolding, passing vehicles and roadworks are omitted. The trees retain their summer canopy.

The six aerial views were used to check roof alignment, the spacing of the western approaches, and the relationship between Sussex Mews and the Old Auction House. The model covers the walking area. The surrounding blocks, concealed roofs and gardens have less detail.

To repeat the approximate views with the development server running, use the following command. The first twelve names follow the supplied street views in order. The last two show the sculpture from the promenade.

```sh
CLEAN=1 W=1050 H=576 node scripts/shots.mjs lowerWest lowerEast tapRoof wallSteps victoria bearRear potteriesApproach mewsMouth lindenFlats lindenBend lowerPlate nevillGate bearFront bearAngle
```

## Features modelled from the photographs

- The Bath House has pale masonry, strong horizontal cornices, a low parapet and a recessed central entrance. The old Fish Market has a steep decorated gable, a central glazed door and black timber posts on red-brick plinths.
- The Upper Walk changes character along its length. White weatherboarding alternates with stucco, sash windows and a few red brick fronts. Open balconies, rooms projecting over the whole arcade and the glazed veranda behind the hanging clock require different sections.
- On the Lower Walk, the Duke of York has small dormers on a pitched roof, a dark fascia and flower baskets. Neighbouring first-storey windows include projecting bays and wrought-iron balconies. The Corn Exchange and Royal Victoria House have lettering on their parapets and dark contrasting trim.

These models use approximate dimensions, repeated joinery details, and a mixture of shop identities from different years. The walkable rooms at [Trevor Mottram](mottram.md), [Pantiles Cameras](cameras.md), [Hattons](hattons.md) and the [Sussex Arms](../sussex/interior.md) use photographs and estimated dimensions. Each has a continuous route through the doorway. [Closed shop rooms](shopRooms.md) have their own furnishings, ceilings and stock behind glass. [The Duke and Fish Market](dukeRooms.md) use a separate set of meshes. The [side passages](passages.md) and [Lower Walk](lowerDisplays.md) also have rooms fitted in three dimensions behind the glass.

## Street-level details

The [local reference gallery](../refs/gallery.html) contains the site photographs used for these details. The sources identify businesses and architectural features at the time of the photographs. Paintwork, lettering, merchandise and window displays in the model are interpretations.

- The [High Street Project photographs of the café](https://twu3ahighstreetproject.weebly.com/uploads/4/7/4/0/47406687/no-42-the-pantiles-the-pantiles-cafe_orig.jpg), [The Wine Rooms](https://twu3ahighstreetproject.weebly.com/uploads/4/7/4/0/47406687/no-40-the-pantiles-the-wine-rooms_orig.jpg) and [Hattons](https://twu3ahighstreetproject.weebly.com/uploads/4/7/4/0/47406687/no-38-the-pantiles-hattons_orig.jpg) locate Nos. 42, 40 and 38. Compare the [estate directory](https://thepantiles.com/eat-drink-shop/hattons/) and [No. 40 letting particulars](https://www.durlings.co.uk/wp-content/uploads/2023/02/The-Pantiles-40-The-Wine-Rooms-TW-2.pdf). The model divides the frontage into narrow shops and leaves the canopy posts on the arcade line.
- The clock projects from the glazed room above [Charlotte’s at 26–28](https://charlottesinthepantiles.co.uk/contact/). The separate [Pantiles Cameras shop at 22](https://www.pantilescameras.co.uk/static/our_stores.html) has a blue hanging board, a shield under the colonnade and a display of cameras and lenses. Compare `pa-012`, `pa-029`, `furref-037` and `furref-065`.
- On the opposite side, `pa-026`, `pa-028` and `furref-098` show the curved windows of No. 7 and the historic R. A. Ashby tiled stallriser beneath Collared. The single projecting bays over [Eggs Eleven](https://eggs-eleven.com/) and Ripples follow `pa-007`. The navy bath and washstand draw on [Ripples’ showroom](https://www.ripplesbathrooms.com/tunbridge-wells-showroom) and [photographs of the fit-out](https://kbbfocus.com/news/4404-ripples-franchisee-roan-kelly-on-his-new-tunbridge-wells-showroom).
- [Trevor Mottram’s history](https://trevormottram.co.uk/about-us) confirms the cookware shop expanded from 35–37 into No. 33. The double bow windows, arched fanlight, green fascias, ceramic plates and timber shelves follow `pa-014`, `pa-015`, `furref-045` and `furref-054`. The jewellers towards the end of the row draw on `pa-017` and `pa-018`.
- The three dormers, projecting pub sign, lamps and hanging baskets on the long elevation of the Duke of York follow `pa-001`. Opposite, the arched lettering on the Fish Market gable and its glazed timber bays follow `pa-031`.

The renderer generates signs, enamel plate patterns, ironwork and window graphics with canvas drawing commands. The smaller pieces share a texture atlas. These details do not need network access at runtime.

## Local texture files

The assets in `public/architecture` are WebP conversions from [Poly Haven](https://polyhaven.com/license) under CC0. Walls use diffuse and OpenGL normal maps. Five brick finishes also have packed height, occlusion and roughness data from the same scans. The fragment shader accounts for the recess into a mortar joint at close range, fades that effect to normal mapping over distance, and keeps the original texture gradients to avoid sparkling as the viewpoint moves. See [the conversion script](../../scripts/brickwork.mjs) and [the material](../../src/brickwork.js).

- [Red Bricks 04](https://polyhaven.com/a/red_bricks_04) by Rob Tuytel
- [Roof Slates 03](https://polyhaven.com/a/roof_slates_03) by Rob Tuytel
- [White Stucco 02](https://polyhaven.com/a/white_stucco_02) by Dimitrios Savva
- [Yellow Brick](https://polyhaven.com/a/yellow_brick) by Rob Tuytel
