# Coach house and workshops, Sussex Mews

The [Three.js model](../../src/coachHouse.js) follows the courtyard side of the mews, opposite the [Sussex Arms](../sussex/README.md). From the foot of the steps, the three blue carriage doors lead the eye to a row of lower workshops. The west end has a recessed service entrance, an enamel street plate and a separate brick gable with a louvred vent.

## Visual references

| View | Details used |
| --- | --- |
| [The Spring Rooms at no. 4](https://www.thespringrooms.com/contact-us) and its [close view of the shopfronts](https://images.squarespace-cdn.com/content/v1/5e203a9253f79623114ad142/1597677881899-1FV2F20MBVDBAJ9IBPFM/Spring+Lower+Pantiles.jpeg) | Four folding panels per bay, three shades of blue, panel grooves, black knobs, letter plates, staggered recesses, the three fanlights, white weatherboards, copper-edged roundel, geraniums and two globe lamps. |
| [Durlings, Eridge House](https://www.durlings.co.uk/property/details/43750/eridge-house-coach-and-horses-passage-the-pantiles-tunbridge-wells-kent-tn2-5np-office) and the [courtyard view](https://durlingscrm.agencypilot.com/crm/store/property/d39214af-5df8-4cc7-aaed-eaea2de2d9e8_web.jpg?v=639047022171570000) | Direction of the two pavement boards, clinic plaques, pale glazing mesh on the eastern wing, low slate eaves, relief of the roof trim and clock silhouette. |
| [Pantiles Podiatry](https://www.pantilespodiatry.co.uk/contact-us/), [Inez Beauty Clinic](https://www.inezbeautyclinic.co.uk/ourstory) and [Thurlwell’s advertisement for Studio 6](https://content.yudu.com/libraryHtml/A43kd0/TheINDEXMagazineIssu/11.html) | Lettering and shop identities for the central and right bays. |
| [Nexus Health at 7–8 Sussex Mews](https://www.nexushealthandfitness.co.uk/contact/) and [the studio doorway](https://www.nexushealthandfitness.co.uk/wp-content/uploads/2026/02/DSC07732_converted.avif) | The split door, vertical letter plate, frosted arches and contemporary lettering on the lower wing. The edge of the projecting sign is visible in the original [2025 photograph by Tilman2007](https://commons.wikimedia.org/wiki/File:1065868_II_THE_SUSSEX_ARMS_PUBLIC_HOUSE,_SUSSEX_MEWS_Tunbridge_Wells_20250825_0002.jpg). |
| [Clock](photos/clock.jpg), [workshops](photos/west-workshops.jpg) and [western lane](photos/mews.jpg) | Earlier door colours, clock louvres, downpipes, skylights and changes in roof height. Photograph credits and licences are in the [passage study](README.md). |
| [The rear of the Sussex Arms in 2009](../sussex/annexe.jpg) by [Nigel Chadwick](https://commons.wikimedia.org/wiki/File:Sussex_Arms,_Sussex_Mews_-_geograph.org.uk_-_1186682.jpg) | The positions of the last two windows, loading portal, street plate and vented gable in relation to the back of the pub. |

The scene combines photographs from different dates. It keeps the photographed Studio 6 sign. [Latitude Natural Health](https://www.latitudenaturalhealth.co.uk/tunbridge-wells-clinic/) also gives 6–8 Sussex Mews as its address. Treat the names as a record of the photographed frontage. Small lettering, window displays, interiors, planting and some details at the Frant Road end are illustrative. The shop interiors provide depth behind the glass. The walking route stays outside.

## Roof survey

I fitted paired planes to subsets of the [Environment Agency laser returns](returns.csv.gz) using a robust least-squares fit. Heights use the [project grid](../geo/README.md) in metres above 80.6 m AOD. Each row reports the estimated ridge at the middle of the fitted area. The slope is rise divided by horizontal run.

| Roof | Samples | Ridge height | Slope |
| --- | ---: | ---: | ---: |
| Main gable | 160 | 7.95 | 0.435 |
| East wing by the steps | 94 | 5.27 | 0.412 |
| Upper west wing, two sections | 103 | 4.26 | 0.411–0.416 |
| Lower west wing | 92 | 4.00 | 0.410 |
| Transverse gable at west end | 34 | 4.44 | 0.770 |

The clock-house ridge runs along x ≈ −4.22 at z = 80. The lower west ridge runs along z ≈ 78.70 at x = −26.65. The final small roof crosses it at x ≈ −33.39 at z = 77. The overhangs, wall openings, turret cap and vane use the photographs to fill gaps between laser returns. The [passage notes](README.md) describe the November 2018 flight, source licences and limitations.

## Browser assets

[Brick Wall 09](https://polyhaven.com/a/brick_wall_09) by Rob Tuytel and Matterfield, from Poly Haven under [CC0](https://polyhaven.com/license), supplies the 1K [colour](../../public/passage/brick_wall_09.webp) and [OpenGL normal](../../public/passage/brick_wall_09_n.webp) maps. The colour map has adjusted saturation and contrast. Both maps are converted to WebP. Additional daylight variation and damp stains use vertex colours. The timber, slate and paving share the project’s existing materials. All lettering, signs, clock graphics and decals are drawn in the browser. The reference photographs stay outside the runtime assets.
