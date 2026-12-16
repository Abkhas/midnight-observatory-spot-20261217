// The Midnight Observatory — catalogue and deterministic plate generator.
// 16 domes x 12 nights x 12 lenses = 2,304 plates. Every plate is painted
// twice; Sister Umbra, the Eclipse Forger, alters exactly 14 of the 18
// catalogued objects in the second painting. 18 objects x 7 ways she can
// alter them = 126 kinds, and 2,304 x 14 = 32,256 differences in all.
// Nothing here is claimed by hand: plateDifferences() derives every
// difference from the plate index, and tools/verify.mjs regenerates all
// 2,304 plates and counts them again from scratch.

export const DOMES = [
  'Umbral Dome', 'Cinder Vault', 'Pale Meridian', 'Widow’s Cupola',
  'Saltglass Roof', 'The Ninth Arch', 'Vesper Turret', 'Owl Lantern Loft',
  'Comet Cistern', 'Brass Ecliptic', 'Moth Observatory', 'The Cold Lens',
  'Harbour Zenith', 'Frost Astrolabe', 'Sister’s Balcony', 'Last Star Annex',
];
export const NIGHTS = [
  'First Dark', 'Thin Moon', 'Copper Dusk', 'The Long Blink', 'Frostfall',
  'Moth Night', 'Silver Rain', 'The Hollow Hour', 'Ember Dark',
  'Glass Wind', 'Deep Meridian', 'Eclipse Eve',
];
export const LENSES = [
  'Amber', 'Violet', 'Sea-Glass', 'Rose', 'Smoke', 'Honey',
  'Ice', 'Plum', 'Verdigris', 'Pearl', 'Indigo', 'Ember',
];

// The 18 objects Sister Umbra can forge. x/y/r are the object's home slot
// inside a 492x330 plate; the same slot is used on both twins, so a click
// on either painting lands on the same catalogue entry.
export const OBJECTS = [
  { id: 'ringed-planet', name: 'ringed planet', x: 48, y: 60, r: 31, hue: '#e8b34b', alt: '#7fd4c1' },
  { id: 'crescent-moon', name: 'crescent moon', x: 128, y: 54, r: 27, hue: '#f4e3b2', alt: '#e88ca0' },
  { id: 'comet', name: 'comet', x: 208, y: 62, r: 29, hue: '#bfe9ff', alt: '#ffb37f' },
  { id: 'red-planet', name: 'red planet', x: 288, y: 54, r: 26, hue: '#d95f43', alt: '#5f8dd9' },
  { id: 'teal-planet', name: 'teal planet', x: 368, y: 62, r: 27, hue: '#3fa7a0', alt: '#c95fd9' },
  { id: 'star-lantern', name: 'star lantern', x: 446, y: 56, r: 26, hue: '#ffd76a', alt: '#8affc1' },
  { id: 'brass-telescope', name: 'brass telescope', x: 50, y: 152, r: 30, hue: '#c98a3d', alt: '#6ab0e8' },
  { id: 'observatory-dome', name: 'observatory dome', x: 130, y: 150, r: 31, hue: '#8fa3c7', alt: '#e8b34b' },
  { id: 'armillary', name: 'armillary sphere', x: 210, y: 152, r: 29, hue: '#d9c27a', alt: '#7fd4ff' },
  { id: 'hourglass', name: 'hourglass', x: 290, y: 150, r: 27, hue: '#e8d9a0', alt: '#ff9d7f' },
  { id: 'astrolabe', name: 'astrolabe', x: 370, y: 152, r: 29, hue: '#b08d57', alt: '#9fe87f' },
  { id: 'owl', name: 'roosting owl', x: 446, y: 150, r: 27, hue: '#a9744f', alt: '#7f9fe8' },
  { id: 'cottage', name: 'lamp cottage', x: 50, y: 244, r: 30, hue: '#e8e0c8', alt: '#8ad4ff' },
  { id: 'pine', name: 'frost pine', x: 130, y: 242, r: 30, hue: '#2e7d5b', alt: '#d95f8a' },
  { id: 'roof-cat', name: 'roof cat', x: 210, y: 246, r: 27, hue: '#7a6aa8', alt: '#e8e0c8' },
  { id: 'star-atlas', name: 'star atlas', x: 290, y: 244, r: 28, hue: '#7a4a8c', alt: '#3fa7a0' },
  { id: 'weathervane', name: 'weathervane', x: 370, y: 242, r: 28, hue: '#c7ccd9', alt: '#ffd76a' },
  { id: 'crystal-ball', name: 'crystal ball', x: 446, y: 244, r: 27, hue: '#a8d8ea', alt: '#ffb3d9' },
];

// The 7 ways Umbra forges an object. Each is drawn, not described: the
// scene renderer applies exactly this change to the right-hand twin.
export const FAMILIES = [
  { id: 're-dyed', verb: 're-dyed', note: 'cold guesses cost double' },
  { id: 'eclipsed', verb: 'eclipsed away', note: 'she steals these first' },
  { id: 'mirrored', verb: 'mirrored', note: 'pays half without the moonlens' },
  { id: 'resized', verb: 'grown or shrunk', note: 'pays +6 seconds' },
  { id: 'drifted', verb: 'set drifting', note: 'its click ring moves with it' },
  { id: 'miscounted', verb: 'miscounted', note: 'count its orbiting sparks' },
  { id: 'tilted', verb: 'tilted', note: 'leans against the ecliptic' },
];

export const PLATES = DOMES.length * NIGHTS.length * LENSES.length; // 2304
export const PER_PLATE = 14;
export const KINDS = OBJECTS.length * FAMILIES.length; // 126
export const TOTAL_DIFFERENCES = PLATES * PER_PLATE; // 32256

export function plateName(index) {
  const dome = DOMES[Math.floor(index / (NIGHTS.length * LENSES.length)) % DOMES.length];
  const night = NIGHTS[Math.floor(index / LENSES.length) % NIGHTS.length];
  const lens = LENSES[index % LENSES.length];
  return { dome, night, lens, label: `${dome} · ${night} · ${lens} lens` };
}

// The 14 forgeries on one plate, derived from the plate index alone.
// Objects step by 1 (14 distinct of 18), families step by 3 (coprime with
// 7), so across the 2,304 plates every one of the 126 kinds is forged.
export function plateDifferences(index) {
  const out = [];
  for (let k = 0; k < PER_PLATE; k++) {
    const object = OBJECTS[(index + k) % OBJECTS.length];
    const family = FAMILIES[(index + 3 * k) % FAMILIES.length];
    out.push({
      plate: index,
      slot: k,
      objectId: object.id,
      objectName: object.name,
      familyId: family.id,
      kind: `${object.id}:${family.id}`,
      label: `${object.name} ${family.verb}`,
      x: object.x,
      y: object.y,
      r: object.r,
    });
  }
  return out;
}

// Small deterministic PRNG (mulberry32) so scenery is identical on both
// twins and identical on every load — no Math.random anywhere.
export function seeded(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
