# Pink Alley and Market Street

The walk links Bath Square with the lane behind the Duke of York. Its centre follows OpenStreetMap ways 60615490 and 209213192. Ways 1168303609–1168303615 show the recessed entrance, the bend round No. 7 and the yards behind the shops. Geometry is in the rotated [site grid](README.md).

## Levels

[Environment Agency point cloud, 2018, TQ5535](https://environment.data.gov.uk/tiles/collections/survey/national_lidar_programme_point_cloud/2018/1/TQ5535) gives ground levels and roof returns. The small extract in `east.csv.gz` uses the [same transformation as the passage](../passage/README.md). To reproduce it, run `python3 scripts/passage.py --east --raw /path/to/TQ5535_P_10780_20181117_20181117.laz`.

| Station | Grid x | Grid z | Median m relative to 80.6 m AOD |
| --- | ---: | ---: | ---: |
| Behind the Duke | 39.5 | 20 | +0.50 |
| Head of Market Street | 54 | 22.03 | +0.04 |
| Middle of alley | 62 | 24 | −0.46 |
| Behind No. 7 | 82 | 28 | −1.11 |
| East side of No. 7 | 84 | 19 | −0.67 |
| Bath Square end | 86.9 | 6.7 | −0.17 |
| Nevill Street approach | 104 | 21 | −0.60 |
| Market Street bend | 52 | 37 | −0.83 |

Returns within 1.55 m of each station and below +2.5 m were used to estimate the centre of the paving. The model interpolates between sections and blends into the existing levels of Bath Square and the Lower Walk. Kerbs and thresholds are modelled separately. The office wing steps back at the entrance, with its main roof about 9.6 m above site zero.

## Photographic and architectural evidence

- [Historic England, No. 7](https://historicengland.org.uk/listing/the-list/list-entry/1066598) and the [Kent record](https://heritage.kent.gov.uk/Monument/MKE151) describe the curved four-step approach and trellis. [Side and chimney](https://commons.wikimedia.org/wiki/File:The_Pantiles_-_geograph.org.uk_-_6864302.jpg) and [corner plaque](https://commons.wikimedia.org/wiki/File:Historical_notice_on_a_building_in_Pink_Alley_-_geograph.org.uk_-_7585163.jpg) show the overlap of the white boards, the return of the display and the position of the street name.
- [No. 5 and the alley, August 2025](https://commons.wikimedia.org/wiki/File:1084433_II_5,_THE_PANTILES_Tunbridge_Wells_20250825_0004.jpg) shows the dark shopfront, hanging lantern, slate dormers, brown brick rear wall and coloured bins. The [Goad plan](https://docs.planning.org.uk/20231020/238/RP3EJHTYLAV00/kemki8foclj1iv2k.pdf#page=3) identifies the L-shaped wing of Pantiles House.
- The [rear service court survey](https://docs.planning.org.uk/20251223/238/T75WF6TYKDP00/dtu0dubgn2ndiz3t.pdf#page=12) shows the whitewashed facade and cooling units. [Market Cellars](https://www.onthemarket.com/details/18957435/) shows sage paint, double doors and a short run of brick footway. [Rear stair](https://www.rightmove.co.uk/properties/95616582/) shows the black ironwork and blue fanlight doors.

## Market Street

[The estate plan](https://docs.planning.org.uk/20250228/238/SS181QTYM4X00/pn902gku10ew93cf.pdf) places the junction beside No. 21. [Catherine Hills’ archive](https://www.catherinehillsjewellery.com/blogs/news/shop-history-to-do) shows the projecting iron sign, white shop window and contrasting corner trim. A view from the Howard Neville years also shows a brick boundary and parked vehicles across the road.

The two parts of Market Cellars follow OpenStreetMap ways 1168303606 and 1168303605. The front of the sage building runs from (50.81, 37.18) to (51.34, 42.35). The second wing turns towards (52.65, 46.17). The 2018 returns place the eaves near +4.0 m and the highest roof surfaces near +5.0 m. The letting photographs show the spearhead gate, 21b plaque, Juliet balcony, brick paving and worn double yellow lines. The rear stair and doors are fitted to the approximate outline of way 1168303607.

The flower seller, delivery van, loading ropes and planted enclosure are an interpretation of a market day. The [panel van study](https://commons.wikimedia.org/wiki/File:2007_Peugeot_Partner_L600_1.6_Rear.jpg) informed the proportions, rear doors and lights. The signwriting and number plate are fictional. They mark the end of the walk while keeping the views down the service lane open.

The sources span different years. Upper windows, service doors, inaccessible yards and the arrangement of movable objects are reconstructed. Shop names and signs reflect a mixture of dates. The model does not assert present tenancy or public access rights. No source photographs are distributed.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Elevations © Environment Agency copyright and/or database right 2018, [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
