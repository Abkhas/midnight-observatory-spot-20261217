// The wager economy of the Midnight Observatory. Every hunt is a priced
// decision made before the plate is unrolled: wager star-silver on a clean
// plate, buy tools at posted prices, or guess free and pay for being wrong.
// Blind pressing is negative-EV by construction — a wrong click costs more
// than a find pays unless the streak and chain are alive.

export const WAGERS = [0, 70, 180];
export const TOOLS = [
  { key: '1', id: 'moonlens', name: 'MOONLENS', price: 64, blurb: 'circles one region' },
  { key: '2', id: 'chart-crew', name: 'CHART CREW', price: 28, blurb: 'names kind + row, +25s' },
  { key: '3', id: 'comet-flare', name: 'COMET FLARE', price: 124, blurb: 'freezes Umbra for 40s' },
  { key: '4', id: 'guess', name: 'GUESS FREE', price: 0, blurb: 'wrong -40, -8s, chain ✗' },
];

// Three ways to choose the next dome from the board. Faster eclipse,
// richer finds, dearer tools — the wager is placed knowing which.
export const TIERS = [
  { id: 'quiet', name: 'Quiet Zenith', stealEvery: 30, findBonus: 1.0, toolMult: 1.0, note: 'Umbra every 30s · finds +0%' },
  { id: 'meridian', name: 'Meridian Watch', stealEvery: 20, findBonus: 1.35, toolMult: 1.25, note: 'Umbra every 20s · finds +35% · tools +25%' },
  { id: 'eclipse', name: 'Eclipse Rush', stealEvery: 14, findBonus: 1.7, toolMult: 1.6, note: 'Umbra every 14s · finds +70% · tools +60%, drift creeps' },
];

export function newPurse() {
  return { silver: 720, streak: 0, chain: 1, wager: 180, kindsProven: new Set() };
}

// A find pays 55 silver, scaled by streak and chain and the dome tier.
// Mirrored forgeries pay half unless the moonlens ring is live; resized
// forgeries pay time instead of silver.
export function findPayout(purse, tier, familyId, lensLive) {
  let pay = Math.round(55 * tier.findBonus * (1 + 0.25 * Math.min(purse.streak, 8)) * purse.chain);
  if (familyId === 'mirrored' && !lensLive) pay = Math.round(pay / 2);
  return pay;
}

export function wrongClickCost(familyId) {
  // Re-dyed forgeries punish cold guesses: the dye is fresh and it stains.
  return familyId === 're-dyed' ? 80 : 40;
}

// Clean plate = no wrong click and Umbra stole at most one. The wager is
// refunded doubled and the chain grows; a sloppy plate forfeits it.
export function settleWager(purse, wrongClicks, stolen) {
  const clean = wrongClicks === 0 && stolen <= 1;
  if (clean) {
    const refund = purse.wager * 2;
    purse.silver += refund;
    purse.chain = Math.min(4, purse.chain + 1);
    return { clean, refund };
  }
  purse.silver -= purse.wager;
  purse.chain = 1;
  return { clean, refund: -purse.wager };
}

export function toolPrice(tool, tier) {
  return Math.round(tool.price * tier.toolMult);
}

// Proving all 126 kinds on the eclipse chart pays 900 silver back into
// the economy — the long game that makes kind-hunting worth a wager.
export const CHART_COMPLETION_BONUS = 900;
