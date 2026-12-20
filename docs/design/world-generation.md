# GDD-01 · World generation and planetary systems

[Home](../../README.md) · [Design overview](game-design-overview.md) · [World model](../technical/world-model.md)

**Version 0.2 · Design draft · 20 December 2026**

A first-time player should see the shaman, a farmer and a dry field in one glance. Much later, the same player might have to choose which of three distant valleys to protect before a storm arrives. The world grows along with the player’s ability to act across it.

## Scale and difficulty

**Campaign rule.** Early levels usually take place on smaller, gentler planets. Later levels generally offer more territory and more demanding environments. Allow exceptions. A tiny volcanic island can test an experienced player’s judgement, and a fertile continent can give them room to experiment after a hard encounter.

Treat physical size, usable land and environmental pressure as separate decisions. Keep walking speed, hut footprints and the reach of a given unmodified miracle consistent across worlds. A larger world should make a long journey matter. Keep routine errands close to home.

| Proposed size | Surface area relative to Tiny | Example design use |
| --- | ---: | --- |
| Tiny | 1× | Learn one intervention within sight of home |
| Small | 2× | Explore a second shore and establish a route |
| Medium | 4× | Choose between valleys with different resources |
| Large | 8× | Maintain supply lines through seasonal changes |
| Huge | 16× | Delegate protection of distant settlements |
| Colossal | 32× | Manage several regions with competing needs |

These are comparison points for experiments. Doubling a sphere’s radius quadruples its surface area. For twice the area, multiply the radius by √2. Terrain sampling resolution controls detail separately. The [technical example](../technical/world-model.md#proposed-world-definition) sets no canonical starting radius.

Record usable building area, shortest safe travel time, number of independent routes and distance to essentials alongside total area. A large ocean world may offer less settlement space than a small grassland planet. Leave exact radii and population targets open until travel and performance have been tested.

## Teaching through the environment

Introduce one unfamiliar pressure at a time. Show its warning, give the player an available response and make the result visible. Combine pressures only after players have encountered them separately.

| Campaign stage | Conditions | Decision the environment teaches |
| --- | --- | --- |
| [Level 1 · The First Believer](first-believer.md) | Tiny temperate world, one community, one dry patch. No countdown or danger. | Where will a little rain make a difference? |
| Early exploration | Gentle slopes, nearby food and wood, forgiving weather | Where should a settlement expand without losing access to water? |
| First terrain lesson | Two nearby shores, visible shallows, no hostile deadline | Where can a short, walkable route be raised? |
| [The Narrow Crossing](first-settlement.md) | A timed crop failure and a rival with access to the same route | Spend mana on relief or open the route first? |
| Later worlds | Seasonal shortages, rough terrain or local hazards | Which community can cope alone and which needs intervention? |
| Advanced worlds | Overlapping threats in distant regions | Which risks can infrastructure, magic or local leadership handle? |

Only the opening level has a fixed campaign position. Several lessons may share a planet. A new mechanic does not require a new planet.

## How a world is made

Use authored locations for critical lessons and seeded generation for variation. A scenario states what must be possible before the world is accepted.

1. **Choose a world profile.** Set physical scale, sea level and intended landforms. Choose the starting region and the player’s available abilities.
2. **Shape the surface.** Form continents, bays, ridges and islands. Follow coastlines and paths across surface seams. The player should never see the underlying cube.
3. **Make places recognisable.** Give the starting region a distinctive outline visible from orbit and a related landmark at ground level. On Aethea, follow the forked ridge to the narrow strait. Keep important approaches clear of dense tree cover.
4. **Place life and resources when needed.** Use slope, elevation and water access to guide vegetation and settlement placement. Put essential early resources within safe reach. Reserve scarcity and dangerous shortcuts for lessons that provide alternatives.
5. **Check the intended choices.** Verify the world with the starting abilities and actual movement rules. A field in sight may be outside casting range. A visible sandbar may still be too steep to cross.
6. **Keep the accepted result reproducible.** Record the seed, generator version, resolution, profile revision and authored overrides. Save the accepted seed if a candidate was rejected. Restore that exact starting state on restart.

For authored campaign levels, check candidates during development and ship a verified starting layout. If a change breaks the layout, flag the failed condition and keep the last compatible version available. In the free terrain playground, allow unusual seeds and offer a way back to the reference strait.

## World checks by milestone

| Test world | Accept when | Reject when |
| --- | --- | --- |
| Terrain PoC | The player can find the reference strait, join the islands and reopen the channel on both target resolutions. A second test location exercises a three-face corner. | Brush strokes leave cracks or the channel disappears at a supported resolution. |
| First Believer | Shaman, farmer and crop start in one view. The whole target fits the starting rain footprint. | A tree hides the field, walking is required, the farmer can miss the event or weather solves the lesson automatically. |
| Narrow Crossing | Both shores can support a cast. The field is reachable from the western point. A walkable crossing fits the initial mana budget. | A dry route around the far side bypasses the dilemma, or the intended crossing strands its builder. |

Compare the same trial at different resolutions before changing world size. For the scale experiment, keep local walking distances and abilities fixed while increasing the territory beyond the starting region. Observe when extra space creates a choice and when it simply adds waiting.

## Boundaries for future worlds

The first build needs only an editable sphere, [finite water seeded from an initial sea level](../technical/hydrology.md), legible surface types and navigation landmarks. Forests may be visual cover. Water entering a depression does not yet demonstrate river flow. The opening scenario can water a single field without simulating a global climate.

Later profiles can vary gravity, day length, seasons, weather, palettes, fauna, species and access to magic independently. Introduce a property alongside its first gameplay consequence. For example, on a flooded world, validate separate routes for walking and amphibious travellers. Keep biological movement abilities independent from political or religious allegiance.

**[GDD-02 navigation test](world-navigation.md).** Can a player rotate away from a familiar bay, find it from orbit and zoom to the same field on a phone without casting accidentally?
