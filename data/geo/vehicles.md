# Parked vehicles

The supplied April 2026 street views show a van on Lower Walk below the sculpture. The aerial views show marked spaces beside the [Old Auction House](auction.md). The [placements](../../src/vehicles.js) follow these references. The specific vehicles, colours and registrations are illustrative.

| Location | Source model | Centre (x, z) in metres |
| --- | --- | --- |
| Lower Walk | [White delivery van](https://mint.gg/free-3d-models/white-delivery-van) | −55.14, 11.994 |
| Lower Walk | [Burgundy hatchback](https://mint.gg/free-3d-models/burgundy-hatchback-car) | −38.97, 11.924 |
| Upper parking deck, western bays | [Blue hatchback](https://mint.gg/free-3d-models/blue-hatchback-car) | −68.89, 71.84 |
| Upper parking deck, eastern bays | [White crossover](https://mint.gg/free-3d-models/white-crossover-suv) | −49.18, 71.69 |

Both vehicles on [Lower Walk](../../src/lowerRoad.js) sit in the long white parking strip. The yellow restriction, stair approach, recess by the cycles and view up to the sculpture remain clear. The deck cars occupy marked bays on either side of the café terrace, leaving the through aisle open between Linden Park Road and the steps.

Local positive X points forwards. Each body follows the ground sampled across its wheelbase and track, with an 8 mm downward offset for tyre contact. Each collision box uses the vehicle's [dimensions](../../src/vehicleDimensions.js) over the mirrors, with an allowance for the front and rear plates. The plate mounts follow the bumper depth sampled at nine points.

## Rebuilding the assets

The four original GLBs are from [Mint's AI-generated collection](https://github.com/mintdotgg/free-3d-models), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Download each linked model into one directory, using the last segment of its page URL as the filename with a `.glb` extension. From the repository root run

```sh
node scripts/vehicles.mjs /path/to/glbs
```

The [importer](../../scripts/vehicles.mjs) verifies the original files by SHA-256 before decoding their specific GLB layout. The [paint pass](../../scripts/vehicleFinish.mjs) projects lamp lenses, panel lines, glazing and wheel detail onto the curved surfaces. It writes the compressed mesh and three WebP maps per vehicle to `public/vehicles`. These local files ship with the walk and the portable build. The original GLBs are only needed to rebuild them.
