// Regenerates every plate from the catalogue and proves the counts the
// cover claims: 2,304 plates, 14 differences each, 32,256 in all, across
// 126 kinds (18 objects x 7 forgeries). Exits non-zero on any mismatch.
import {
  KINDS, OBJECTS, PER_PLATE, PLATES, TOTAL_DIFFERENCES, plateDifferences,
} from '../game/src/catalogue.js';

let differences = 0;
const kindCounts = new Map();
const objectIds = new Set(OBJECTS.map((o) => o.id));

for (let plate = 0; plate < PLATES; plate++) {
  const diffs = plateDifferences(plate);
  if (diffs.length !== PER_PLATE) throw new Error(`plate ${plate}: ${diffs.length} differences`);
  const seenObjects = new Set();
  for (const d of diffs) {
    if (!objectIds.has(d.objectId)) throw new Error(`plate ${plate}: unknown object ${d.objectId}`);
    if (seenObjects.has(d.objectId)) throw new Error(`plate ${plate}: ${d.objectId} forged twice`);
    seenObjects.add(d.objectId);
    if (d.x < 0 || d.x > 492 || d.y < 0 || d.y > 330) {
      throw new Error(`plate ${plate}: ${d.kind} outside the plate at ${d.x},${d.y}`);
    }
    kindCounts.set(d.kind, (kindCounts.get(d.kind) || 0) + 1);
    differences += 1;
  }
}

if (differences !== TOTAL_DIFFERENCES) throw new Error(`${differences} != ${TOTAL_DIFFERENCES}`);
if (kindCounts.size !== KINDS) throw new Error(`${kindCounts.size} kinds != ${KINDS}`);
const counts = [...kindCounts.values()];
console.log(
  `plates=${PLATES} differences=${differences} kinds=${kindCounts.size} perPlate=${PER_PLATE} ` +
  `kindMin=${Math.min(...counts)} kindMax=${Math.max(...counts)} VERIFY OK`,
);
