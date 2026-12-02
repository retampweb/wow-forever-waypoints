# WoW Forever waypoints

A small format and converter for gathering routes in **World of Warcraft: Forever**, so a route can travel as text instead of a screenshot.

This repository ships three example entries, a JSON Schema and a script that turns them into TomTom macros. No scraper, no bundled dataset, no dependencies.

## What's in the box

| Path | What it does | State |
| --- | --- | --- |
| `schema/farm.schema.json` | JSON Schema for one farm entry | draft 2020-12 |
| `data/sample-farms.json` | three entries taken from published guides | example only |
| `src/tomtom.mjs` | library and CLI, Node 18+, zero dependencies | works |
| `examples/tomtom-output.txt` | what the CLI prints for the sample | sample |

## The entry

```json
{
  "id": "iron-ore-rogmar",
  "material": "Iron Ore",
  "profession": "mining",
  "skill": 125,
  "campLevel": null,
  "zone": "Riverglades",
  "area": "Rog'mar",
  "kind": "gathering",
  "precision": "area",
  "coords": { "x": 61.2, "y": 45.1 },
  "source": "https://wowgrind.com/how-to-make-gold/"
}
```

Two numbers are easy to mix up, so the format keeps them apart:

- **`skill`** is a profession gate. `125` means the node gives you nothing below that.
- **`campLevel`** is a fight, not a skill. Silk Cloth does not care about your Tailoring number; a level 37 humanoid camp does.

`precision: "area"` means the coordinates mark the middle of a search circle rather than one confirmed spawn. That distinction matters more than it looks: a dashed circle on a map is a place to ride around, and treating its centre as a fixed point wastes the first ten minutes of every lap.

## Usage

```bash
node src/tomtom.mjs data/sample-farms.json
node src/tomtom.mjs data/sample-farms.json --zone=Riverglades
```

```
/way 61.2 45.1 Rog'mar · Iron Ore
/way 30.5 74.2 Sar'theris Strand · Mithril Ore
/way 52.5 77.5 Harvest Sentries · Silk Cloth
```

Each line is pasted into in-game chat once TomTom is installed. The CLI exits `1` when an entry is invalid or when nothing in the file has coordinates, so it can sit in a check before a commit.

From code:

```js
import { toWaypointList } from "./src/tomtom.mjs";

const lines = toWaypointList(entries, { zone: "Riverglades" });
```

## Where the examples come from

The three entries are copied from guide pages on Wowgrind, an independent fan site for WoW Forever. Its full farm list with maps and waypoints is at **[the WoW Forever gold farm list](https://wowgrind.com/gold-farms/)**.

This repository deliberately does not mirror that list. A route you tested yourself belongs here; the maps and the per-material pages belong there. Keeping the two apart is the whole point of a shared format — the data stays fresh in one place and anything can render it.

## Contributing

- One entry is one location you actually visited.
- Round coordinates to one decimal place.
- Use `precision: "point"` only if you can stand on the spot.
- If the gate is a camp, set `campLevel` and leave `skill` as `null`.
- Run `node src/tomtom.mjs data/sample-farms.json` before opening a pull request.

The schema allows `additionalProperties: false` on purpose. A field nobody reads is a field nobody keeps correct.

## Limits

- TomTom only. Nothing here knows about other waypoint addons.
- Coordinates are map percentages, so they are only meaningful inside one map.
- Fan project. Not affiliated with Blizzard Entertainment, and it ships no game files.
