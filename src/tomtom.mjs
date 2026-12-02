#!/usr/bin/env node
// Turn farm entries into TomTom macros: /way <x> <y> <label>
// Node 18+, no dependencies.

import { readFile } from "node:fs/promises";
import { argv } from "node:process";

/**
 * One entry becomes one chat line, or null when there is nothing to point at.
 * @param {object} entry
 * @returns {string|null}
 */
export function toWaypoint(entry) {
  if (!entry || !entry.coords) return null;
  const { x, y } = entry.coords;
  if (!isInBounds(x) || !isInBounds(y)) {
    throw new RangeError(`${entry.id}: coordinates must sit between 0 and 100, got ${x}, ${y}`);
  }
  return `/way ${x.toFixed(1)} ${y.toFixed(1)} ${label(entry)}`;
}

/** Player-facing label: the spot first, then what you get there. */
export function label(entry) {
  const where = [entry.area, entry.material].filter(Boolean).join(" \u00b7 ");
  return where.replace(/[\r\n]+/g, " ").trim();
}

const isInBounds = (n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100;

/** Same shape check the schema makes, minus the JSON Schema machinery. */
export function validate(entry) {
  const errors = [];
  if (!entry || typeof entry !== "object") return ["entry is not an object"];
  for (const key of ["id", "material", "zone", "area", "kind"]) {
    if (!entry[key]) errors.push(`${key} is required`);
  }
  if (entry.coords && (!isInBounds(entry.coords.x) || !isInBounds(entry.coords.y))) {
    errors.push(`${entry.id}: coords out of range`);
  }
  if (entry.skill != null && !Number.isInteger(entry.skill)) errors.push(`${entry.id}: skill must be an integer or null`);
  return errors;
}

/** All lines for a list, skipping entries without coordinates. */
export function toWaypointList(entries, { zone } = {}) {
  return entries
    .filter((entry) => !zone || entry.zone === zone)
    .map(toWaypoint)
    .filter(Boolean);
}

// --- CLI ---------------------------------------------------------------

if (import.meta.url === `file://${argv[1]}`) {
  const path = argv[2];
  const zoneArg = argv.find((arg) => arg.startsWith("--zone="));
  if (!path) {
    console.error("usage: node src/tomtom.mjs <file.json> [--zone=Name]");
    process.exit(2);
  }
  const entries = JSON.parse(await readFile(path, "utf8"));
  const problems = entries.flatMap(validate);
  if (problems.length) {
    for (const problem of problems) console.error("invalid: " + problem);
    process.exit(1);
  }
  const zone = zoneArg ? zoneArg.slice("--zone=".length) : undefined;
  const lines = toWaypointList(entries, { zone });
  if (!lines.length) {
    console.error("nothing to print: no entry with coordinates" + (zone ? ` in ${zone}` : ""));
    process.exit(1);
  }
  console.log(lines.join("\n"));
}
