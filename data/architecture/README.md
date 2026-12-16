# Building references

[The photographic index](locations.md) links 31 views of listed buildings and streetscape details retrieved for visual study. They are available via Wikimedia Commons and the [listed buildings inventory for Royal Tunbridge Wells](https://en.wikipedia.org/wiki/Listed_buildings_in_Royal_Tunbridge_Wells). The index pairs photographs with the corresponding Historic England records. Several numbers in the inventory reflect earlier numbering schemes. Compare the recorded name and adjoining units when locating a building. The photographs themselves are not included as game textures.

For shop identities, the [retail directory](https://thepantiles.com/eat-drink-shop/) and [estate directory](https://thepantiles.com/wp-content/uploads/2026/05/The-Pantiles-Store-Directory.pdf) are useful. Directory unit IDs do not necessarily correspond to postal addresses. The [heritage record](https://heritage.kent.gov.uk/Monument/MKE151) gives context on the Upper Walk. The street views on pages 3–4 of the [bandstand management plan](https://docs.planning.org.uk/20251024/238/T46EWYTYJ6W00/gyjo880ro5f95jgf.pdf) show the Royal Victoria façade and the buildings opposite it.

## Features modelled from the photographs

- The Bath House has pale masonry, strong horizontal cornices, a low parapet and a recessed central entrance. The old Fish Market has a steep decorated gable, a central glazed door and black timber posts on red-brick plinths.
- The Upper Walk changes character along its length. White weatherboarding alternates with stucco, sash windows and a few red brick fronts. Open balconies, rooms projecting over the whole arcade and the glazed veranda behind the hanging clock require different sections.
- On the Lower Walk, the Duke of York has small dormers on a pitched roof, a dark fascia and flower baskets. Neighbouring first-storey windows include projecting bays and wrought-iron balconies. The Corn Exchange and Royal Victoria House have lettering on their parapets and dark contrasting trim.

These models use approximate dimensions, repeated joinery details, and a mixture of shop identities from different years. The shop interiors are shallow sets for viewing through the glass. The panorama textures below depict other premises. The model does not reproduce the actual interiors.

## Street-level details

The [local reference gallery](../refs/gallery.html) contains the site photographs used for these details. The sources identify businesses and architectural features at the time of the photographs. Paintwork, lettering, merchandise and window displays in the model are interpretations.

- The clock projects from the glazed room above [Charlotte’s at 26–28](https://charlottesinthepantiles.co.uk/contact/). The separate [Pantiles Cameras shop at 22](https://www.pantilescameras.co.uk/static/our_stores.html) has a blue hanging board, a shield under the colonnade and a display of cameras and lenses. Compare `pa-012`, `pa-029`, `furref-037` and `furref-065`.
- On the opposite side, `pa-026`, `pa-028` and `furref-098` show the curved windows of No. 7 and the historic R. A. Ashby tiled stallriser beneath Collared. The single projecting bays over [Eggs Eleven](https://eggs-eleven.com/) and Ripples follow `pa-007`. The navy bath and washstand draw on [Ripples’ showroom](https://www.ripplesbathrooms.com/tunbridge-wells-showroom) and [photographs of the fit-out](https://kbbfocus.com/news/4404-ripples-franchisee-roan-kelly-on-his-new-tunbridge-wells-showroom).
- [Trevor Mottram’s history](https://trevormottram.co.uk/about-us) confirms the cookware shop expanded from 35–37 into No. 33. The double bow windows, arched fanlight, green fascias, ceramic plates and timber shelves follow `pa-014`, `pa-015`, `furref-045` and `furref-054`. The jewellers towards the end of the row draw on `pa-017` and `pa-018`.
- The three dormers, projecting pub sign, lamps and hanging baskets on the long elevation of the Duke of York follow `pa-001`. Opposite, the arched lettering on the Fish Market gable and its glazed timber bays follow `pa-031`.

The renderer generates signs, enamel plate patterns, ironwork and window graphics with canvas drawing commands. The smaller pieces share a texture atlas. These details do not need network access at runtime.

## Local texture files

The assets in `public/architecture` are WebP conversions from [Poly Haven](https://polyhaven.com/license) under CC0. Architectural materials use the diffuse and OpenGL normal maps. Interiors use part of each tone-mapped panorama.

- [Art Studio](https://polyhaven.com/a/art_studio) by Oliksiy Yakovlyev
- [Comfy Café](https://polyhaven.com/a/comfy_cafe) by Sergej Majboroda
- [Decor Shop](https://polyhaven.com/a/decor_shop) by Sergej Majboroda
- [Red Bricks 04](https://polyhaven.com/a/red_bricks_04) by Rob Tuytel
- [Roof Slates 03](https://polyhaven.com/a/roof_slates_03) by Rob Tuytel
- [Warm Bar](https://polyhaven.com/a/warm_bar) by Greg Zaal, Jarod Guest
- [Warm Restaurant](https://polyhaven.com/a/warm_restaurant) by Greg Zaal, Jarod Guest
- [White Stucco 02](https://polyhaven.com/a/white_stucco_02) by Dimitrios Savva
- [Witsand Woolshop](https://polyhaven.com/a/witsand_woolshop) by Jenelle van Heerden
- [Yellow Brick](https://polyhaven.com/a/yellow_brick) by Rob Tuytel
