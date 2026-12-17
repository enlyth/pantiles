# The view across Nevill Street

From the Bath House, look towards the bollards at the end of The Pantiles. The south gables of the Church of King Charles the Martyr and its clock are visible above the railings. Looking left from there reveals seven windows and two porches on the London Road elevation. The road, church and neighbouring streets are scenery beyond the pedestrian area.

## Setting out the model

The site follows the [scene grid](README.md). Starting from the OpenStreetMap outline of way 162961896, I fitted the four main roof slopes to the [2018 National LiDAR Programme point cloud](https://environment.data.gov.uk/tiles/collections/survey/national_lidar_programme_point_cloud/2018/1/TQ5535). The [passage survey](../passage/README.md) describes the source flight and conversion to local coordinates. Roof returns put the gable wall approximately two metres nearer The Pantiles than the map trace. The model uses the survey fit, with the church corner at approximately (119.4, 30.5). The axis along London Road runs at −8° in the scene’s x,z plane.

| Feature | Approximate height above the scene datum |
| --- | --- |
| First ridge of the main roof | 11.5 m |
| Ridge carrying the clock | 11.9 m |
| Smaller back ridge | 9.5 m |
| Timber cornice below the belfry | 14.5 m |
| Top of dome, before the finial | 17.5 m |

I used the mapped Nevill Street and London Road alignments to place the carriageway, roundabout and return of the pavement. Ways 1553638822 and 1553646750 define the two nearest shop corners. Simpler façades and the near edges of ways 1553646747, 1553664201 and 1553664202 continue towards the High Street junction. The road level is blended into the existing walk, and the far end of London Road rises to suggest the surveyed gradient. Kerbs, openings, lamps, shop fittings, planting, the clock hands and the weather vane are estimates. The street is shown without traffic. The model combines different dates and does not document a single season or tenancy.

## The eastern entrance

The entrance uses the corners of OpenStreetMap way 1168303610 and the three shop positions on the 1–5 side. The [photograph looking across Nevill Street](https://commons.wikimedia.org/wiki/File:View_across_Nevill_Street_to_the_Pantiles_-_geograph.org.uk_-_3631862.jpg) shows the turquoise jewellery windows, angled doorway, fingerpost, shop boards and the narrow white weatherboard house adjoining No. 1. The [August 2025 view of No. 5](https://commons.wikimedia.org/wiki/File:1084433_II_5%2C_THE_PANTILES_Tunbridge_Wells_20250825_0003.jpg) informed the chamfer at Pink Alley, the white frieze, tall first-floor windows and arched shopfront. The supplied May 2026 street view supersedes the turquoise front at No. 1. It shows an unlettered mauve fascia, dark window frames, lampshades and textile samples. The individual display pieces are interpretations.

The paired low iron gates and their position across the entrance are artistic additions for this walk. Their placement keeps the view of the church open and allows visitors to reach the corner of No. 1. The paving slopes up behind them to the street kerb. A simplified bank and trees on the Common follow the broad rise and canopy visible in the laser returns.

## Photographic studies

The modelling pass reviewed 48 church views and 18 street views from the Wikimedia Commons collections for [King Charles the Martyr](https://commons.wikimedia.org/wiki/Category:King_Charles_the_Martyr_Church,_Tunbridge_Wells) and [Nevill Street](https://commons.wikimedia.org/wiki/Category:Nevill_Street,_Royal_Tunbridge_Wells). These sources guided geometry and colour. The scene uses procedural artwork and the project’s [existing materials](../../public/CREDITS.txt).

- The [August 2025 corner study](https://commons.wikimedia.org/wiki/File:1084478_I_THE_CHURCH_OF_KING_CHARLES_THE_MARTYR,_LONDON_ROAD_Tunbridge_Wells_20250825_0001.jpg) shows the three gables, arched red brick surrounds, cast downpipes, sundial and changes in window tracery. [The south wall](https://commons.wikimedia.org/wiki/File:Church_of_King_Charles_the_Martyr_-_geograph.org.uk_-_4307168.jpg) locates the notice cabinet, railings and street light.
- The [London Road elevation](https://commons.wikimedia.org/wiki/File:Church_of_King_Charles_the_Martyr,_Mount_Sion,_Tunbridge_Wells_%28NHLE_Code_1084478%29_%28August_2021%29_%281%29.jpg) and [another view of the junction](https://commons.wikimedia.org/wiki/File:Church_of_King_Charles_the_Martyr_-_geograph.org.uk_-_5136664.jpg) show the red doors, stone hoods, white cornice and planted troughs.
- [A close view of the clock](https://commons.wikimedia.org/wiki/File:Church_clock_tower_-_geograph.org.uk_-_3817370.jpg) and [the 2012 cupola photograph](https://commons.wikimedia.org/wiki/File:Church_of_King_Charles_the_Martyr,_Mount_Sion,_Tunbridge_Wells_%28NHLE_Code_1084478%29_%28March_2012%29_%28Cupola%29.jpg) show the slatted timber base, single dark dial, arched openings, dome and vane.
- [Nevill Street](https://commons.wikimedia.org/wiki/File:Nevill_St_-_geograph.org.uk_-_6678110.jpg), [the view back up the block](https://commons.wikimedia.org/wiki/File:Traffic_lights_in_Nevill_Street_-_geograph.org.uk_-_7585178.jpg) and [the opposite frontage](https://commons.wikimedia.org/wiki/File:View_across_Nevill_Street_to_the_Pantiles_-_geograph.org.uk_-_3631862.jpg) establish the curve, shop colours and iron railings.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Elevation data © Environment Agency copyright and/or database right 2018 and 2022, [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
