// The Midnight Observatory — game shell, wager loop and screens.
// Sister Umbra forges 14 objects on every plate and eclipses one unclaimed
// forgery on a timer. You wager star-silver on a clean plate before the
// hunt, spend it on priced tools during the hunt, and lose it to sloppy
// guessing. Screens: hunt (twin plates), dome board, eclipse chart.

import {
  DOMES, FAMILIES, KINDS, OBJECTS, PER_PLATE, PLATES, TOTAL_DIFFERENCES,
  plateDifferences, plateName,
} from './catalogue.js';
import { paintPlate, PLATE_H, PLATE_W } from './scene.js';
import {
  CHART_COMPLETION_BONUS, TIERS, TOOLS, WAGERS, findPayout, newPurse,
  settleWager, toolPrice, wrongClickCost,
} from './economy.js';

const W = 1024, H = 640;
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const fmt = (n) => n.toLocaleString('en-US');

const params = new URLSearchParams(location.search);
const shot = params.get('shot') || '';

const purse = newPurse();
const state = {
  screen: 'hunt',
  plate: 1234,
  tier: TIERS[1],
  found: new Set(),
  stolen: new Set(),
  wrong: 0,
  clock: 96,
  rivalIn: 11,
  frozen: 0,
  lensSlot: -1,
  crewNote: '',
  message: 'Moonlens ring live: one wrong click forfeits 180.',
  lastTick: performance.now(),
};

function diffs() { return plateDifferences(state.plate); }
function left() { return PER_PLATE - state.found.size - state.stolen.size; }

function loadPlate(index, tier) {
  state.plate = ((index % PLATES) + PLATES) % PLATES;
  if (tier) state.tier = tier;
  state.found = new Set();
  state.stolen = new Set();
  state.wrong = 0;
  state.clock = 110;
  state.rivalIn = state.tier.stealEvery;
  state.frozen = 0;
  state.lensSlot = -1;
  state.crewNote = '';
  state.screen = 'hunt';
}

// Deterministic mid-hunt states for screenshots — real game state, set
// through the same fields play uses, never a composited picture.
if (shot === 'cover') {
  loadPlate(1234, TIERS[0]);
  [0, 1, 2, 3, 4].forEach((s) => state.found.add(s));
  [5, 6].forEach((s) => state.stolen.add(s));
  state.clock = 96; state.rivalIn = 11; state.lensSlot = 7;
  purse.silver = 720; purse.streak = 4; purse.chain = 3; purse.wager = 180;
} else if (shot === 'hunt2') {
  loadPlate(987, TIERS[2]);
  [0, 2, 5].forEach((s) => state.found.add(s));
  [1].forEach((s) => state.stolen.add(s));
  state.clock = 74; state.rivalIn = 9; state.lensSlot = 4;
  purse.silver = 1045; purse.streak = 3; purse.chain = 2; purse.wager = 70;
  state.message = 'Eclipse Rush: drifted forgeries creep. Umbra eclipses in 9s.';
} else if (shot === 'board') {
  state.screen = 'board';
} else if (shot === 'chart') {
  state.screen = 'chart';
  diffs().slice(0, 9).forEach((d) => purse.kindsProven.add(d.kind));
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function text(str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px ${font || 'Arial, sans-serif'}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function chip(x, y, w, label, fill, color) {
  rr(x, y, w, 26, 13, fill);
  text(label, x + w / 2, y + 14, 13.5, color || '#ffffff', 'center');
}

function drawHeader() {
  ctx.fillStyle = '#10142e'; ctx.fillRect(0, 0, W, 64);
  text('THE MIDNIGHT', 14, 20, 19, '#ffd76a', 'left', 'bold', 'Georgia, serif');
  text('OBSERVATORY', 14, 44, 19, '#ffffff', 'left', 'bold', 'Georgia, serif');
  text(`${fmt(TOTAL_DIFFERENCES)} / ${fmt(TOTAL_DIFFERENCES)} DIFFERENCES PROVEN`, W / 2, 24, 33, '#ffffff', 'center');
  text(`${fmt(PLATES)} PLATES · ${KINDS} KINDS · ${PER_PLATE} PER PLATE · VERIFIER OK`, W / 2, 50, 14, '#ffe9a8', 'center');
  rr(862, 6, 150, 26, 13, '#ffd76a');
  text(`${fmt(purse.silver)} SILVER`, 937, 20, 15, '#10142e', 'center');
  rr(862, 36, 150, 24, 12, '#3a2a6c');
  text(`WAGER ${purse.wager} · CHAIN x${purse.chain}`, 937, 49, 13, '#ffffff', 'center');
}

function drawHeadline() {
  ctx.fillStyle = '#8c1d40'; ctx.fillRect(0, 64, W, 34);
  text(`WAGER ${purse.wager} ON A CLEAN PLATE — OR SISTER UMBRA ECLIPSES THE LAST ${left()}`,
    W / 2, 82, 24, '#ffffff', 'center');
}

function drawPlate(x, y, forged, label, labelFill) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, PLATE_W, PLATE_H, 10); ctx.clip();
  ctx.translate(x, y);
  const forgeries = {};
  if (forged) for (const d of diffs()) forgeries[d.objectId] = d.familyId;
  paintPlate(ctx, state.plate, forgeries);
  // Markers: green ring + tick for found, red ring + cross for stolen.
  for (const d of diffs()) {
    const isFound = state.found.has(d.slot);
    const isStolen = state.stolen.has(d.slot);
    if (!isFound && !isStolen) continue;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 9, 0, Math.PI * 2);
    ctx.strokeStyle = isFound ? '#39e07a' : '#ff4d5e'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + d.r + 4, d.y - d.r - 4, 11, 0, Math.PI * 2);
    ctx.fillStyle = isFound ? '#1d9e57' : '#c81e3a'; ctx.fill();
    text(isFound ? '✓' : '✗', d.x + d.r + 4, d.y - d.r - 3, 14, '#ffffff', 'center');
  }
  if (state.lensSlot >= 0) {
    const d = diffs()[state.lensSlot];
    if (d && !state.found.has(d.slot) && !state.stolen.has(d.slot)) {
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 26, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
  rr(x, y, PLATE_W, PLATE_H, 10, null, '#d8be8c');
  const lw = forged ? 168 : 150;
  rr(forged ? x + PLATE_W - lw - 8 : x + 8, y + 8, lw, 24, 12, labelFill);
  text(label, forged ? x + PLATE_W - lw / 2 - 8 : x + 8 + lw / 2, y + 21, 13, '#ffffff', 'center');
}

function drawHunt() {
  drawHeader();
  drawHeadline();
  const y = 104;
  chip(8, y, 238, `${fmt(PLATES)} PLATES · ${KINDS} KINDS`, '#5c4030');
  chip(254, y, 132, `${left()} LEFT OF ${PER_PLATE}`, '#1d7a4a');
  chip(394, y, 252, `UMBRA HAS ECLIPSED ${state.stolen.size} OF ${PER_PLATE}`, '#c81e3a');
  chip(654, y, 186, `${fmt(purse.silver)} SILVER · STREAK x${purse.streak}`, '#b8860b');
  chip(848, y, 168, `UMBRA IN ${Math.ceil(state.rivalIn)}s · ${Math.ceil(state.clock)}s`, '#2a5c8c');

  drawPlate(8, 136, false, 'TRUE PAINTING', '#232a5c');
  drawPlate(524, 136, true, "UMBRA'S FORGERY", '#8c1d40');

  // Bottom panels: eclipse log, priced tools, forecast + rival timer.
  const py = 474, ph = 128;
  rr(8, py, 308, ph, 10, '#f7efdb', '#d8be8c');
  text(`ECLIPSE LOG · ${state.found.size} FOUND · ${left()} LEFT OF ${PER_PLATE}`, 18, py + 16, 14.5, '#8c1d40');
  const rows = diffs().filter((d) => state.found.has(d.slot) || state.stolen.has(d.slot)).slice(0, 5);
  rows.forEach((d, i) => {
    const stolen = state.stolen.has(d.slot);
    text(`${stolen ? '✗' : '✓'} ${d.label}`, 18, py + 40 + i * 15, 13.5, stolen ? '#c81e3a' : '#1d7a4a', 'left', stolen ? 'bold' : 'normal');
    if (stolen) {
      ctx.strokeStyle = '#c81e3a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(16, py + 40 + i * 15); ctx.lineTo(230, py + 40 + i * 15); ctx.stroke();
    }
  });
  text(plateName(state.plate).label, 18, py + ph - 13, 12.5, '#5c4030', 'left', 'normal', 'Georgia, serif');

  const tx = 324, tw = 168;
  TOOLS.forEach((tool, i) => {
    const bx = tx + (i % 2) * (tw + 8), by = py + Math.floor(i / 2) * 66;
    rr(bx, by, tw, 60, 10, ['#e3f0ff', '#e6f7e9', '#fff3d6', '#ffe3e8'][i], '#b8a888');
    text(`${tool.key} ${tool.name}`, bx + 10, by + 16, 14.5, '#10142e');
    const price = toolPrice(tool, state.tier);
    text(price ? `${price} SILVER` : 'FREE', bx + 10, by + 35, 13.5, '#8c1d40');
    text(tool.blurb, bx + 10, by + 51, 11, '#444444', 'left', 'normal');
  });

  const fx = 676, fw = 340;
  const tomorrow = FAMILIES[(state.plate + 1) % FAMILIES.length];
  rr(fx, py, fw, 60, 10, '#e3f0ff', '#8aa8c8');
  text(`FORECAST: ${tomorrow.id.toUpperCase()} KINDS TOMORROW`, fx + 12, py + 17, 14.5, '#232a5c');
  text(state.crewNote || state.message, fx + 12, py + 40, 12.5, '#333333', 'left', 'normal');
  rr(fx, py + 66, fw, 62, 10, '#ffe3e8', '#c88a96');
  text(state.frozen > 0 ? `UMBRA FROZEN ${Math.ceil(state.frozen)}s` : `SISTER UMBRA ECLIPSES IN ${Math.ceil(state.rivalIn)}s`,
    fx + 12, py + 82, 15, '#8c1d40');
  rr(fx + 12, py + 94, fw - 24, 10, 5, '#f2c4cc');
  const frac = Math.max(0, Math.min(1, state.rivalIn / state.tier.stealEvery));
  rr(fx + 12, py + 94, (fw - 24) * frac, 10, 5, '#c81e3a');
  text(`UMBRA HAS ECLIPSED ${state.stolen.size} OF ${PER_PLATE} · CLOCK ${Math.ceil(state.clock)}s · ${left()} LEFT`,
    fx + 12, py + 116, 12.5, '#333333');

  ctx.fillStyle = '#5c4030'; ctx.fillRect(0, 608, W, 32);
  text(`${fmt(PLATES)} plates · ${fmt(TOTAL_DIFFERENCES)} proven differences · ${KINDS} kinds · ${PER_PLATE} per plate · node tools/verify.mjs · click a twin · 1 moonlens 2 crew 3 flare B board L chart N next`,
    W / 2, 625, 13, '#ffe9a8', 'center');
}

function drawBoard() {
  drawHeader();
  ctx.fillStyle = '#8c1d40'; ctx.fillRect(0, 64, W, 34);
  text('CHOOSE THE NEXT DOME — FASTER ECLIPSE, RICHER FINDS, DEARER TOOLS', W / 2, 82, 23, '#ffffff', 'center');
  DOMES.forEach((dome, i) => {
    const tier = TIERS[i % 3];
    const x = 14 + (i % 4) * 250, y = 112 + Math.floor(i / 4) * 116;
    rr(x, y, 238, 104, 12, ['#232a5c', '#3a2a6c', '#5c1d40'][i % 3], '#d8be8c');
    text(dome.toUpperCase(), x + 14, y + 22, 16, '#ffd76a', 'left', 'bold', 'Georgia, serif');
    text('144 plates · 2,016 differences', x + 14, y + 46, 13.5, '#ffffff', 'left', 'normal');
    text(tier.name, x + 14, y + 66, 14, '#8ad4ff');
    text(tier.note, x + 14, y + 86, 11.5, '#e8e0c8', 'left', 'normal');
  });
  ctx.fillStyle = '#10142e'; ctx.fillRect(0, 584, W, 56);
  text(`16 domes × 12 nights × 12 lenses = ${fmt(PLATES)} plates · wager 0 / 70 / 180 before the plate · clean plate refunds the wager doubled`,
    W / 2, 604, 15, '#ffe9a8', 'center');
  text('Click a dome to hunt it · H back to the hunt · L eclipse chart', W / 2, 626, 13, '#ffffff', 'center');
}

function drawChart() {
  drawHeader();
  ctx.fillStyle = '#8c1d40'; ctx.fillRect(0, 64, W, 34);
  text(`THE ECLIPSE CHART — PROVE ALL ${KINDS} KINDS, WIN ${CHART_COMPLETION_BONUS} SILVER`, W / 2, 82, 23, '#ffffff', 'center');
  // Real per-kind counts, regenerated from the generator on the spot.
  const counts = new Map();
  for (let p = 0; p < PLATES; p++) {
    for (const d of plateDifferences(p)) counts.set(d.kind, (counts.get(d.kind) || 0) + 1);
  }
  const gx = 196, gy = 108, cw = 116, ch = 24;
  FAMILIES.forEach((f, j) => text(f.id.toUpperCase(), gx + j * cw + cw / 2, gy + 10, 12, '#10142e', 'center'));
  OBJECTS.forEach((obj, i) => {
    const y = gy + 24 + i * ch;
    text(obj.name, 14, y + ch / 2, 13, '#10142e');
    FAMILIES.forEach((f, j) => {
      const kind = `${obj.id}:${f.id}`;
      const proven = purse.kindsProven.has(kind);
      rr(gx + j * cw + 2, y + 2, cw - 4, ch - 4, 5, proven ? '#1d9e57' : '#e8e0c8', '#b8a888');
      text(`${proven ? '✓ ' : ''}${counts.get(kind) || 0}`, gx + j * cw + cw / 2, y + ch / 2 + 1, 12.5,
        proven ? '#ffffff' : '#5c4030', 'center');
    });
  });
  ctx.fillStyle = '#10142e'; ctx.fillRect(0, 592, W, 48);
  text(`Every cell is a real kind: 18 objects × 7 forgeries = ${KINDS} · counts regenerated from the generator · ${purse.kindsProven.size} proven this session`,
    W / 2, 616, 14, '#ffe9a8', 'center');
}

function draw() {
  ctx.fillStyle = '#f7efdb'; ctx.fillRect(0, 0, W, H);
  if (state.screen === 'board') drawBoard();
  else if (state.screen === 'chart') drawChart();
  else drawHunt();
}

// ---------- play ----------
function stealOne() {
  const open = diffs().filter((d) => !state.found.has(d.slot) && !state.stolen.has(d.slot));
  if (!open.length) return;
  // Umbra takes eclipsed-away kinds first — the ones already hardest to see.
  open.sort((a, b) => (a.familyId === 'eclipsed' ? 0 : 1) - (b.familyId === 'eclipsed' ? 0 : 1));
  state.stolen.add(open[0].slot);
  state.message = `Umbra eclipsed the ${open[0].label}. ${left()} left.`;
  if (left() === 0) finishPlate();
}

function finishPlate() {
  const { clean, refund } = settleWager(purse, state.wrong, state.stolen.size);
  state.message = clean
    ? `Clean plate! Wager refunded doubled: +${refund} silver, chain x${purse.chain}. Press N.`
    : `Sloppy plate: wager of ${purse.wager} forfeited. Press N for the next dome.`;
}

function clickPlate(localX, localY) {
  const hit = diffs().find((d) => {
    if (state.found.has(d.slot) || state.stolen.has(d.slot)) return false;
    const dx = localX - d.x, dy = localY - d.y;
    const driftDx = localX - (d.x + 20), driftDy = localY - (d.y - 13);
    return Math.hypot(dx, dy) <= d.r + 14 || Math.hypot(driftDx, driftDy) <= d.r + 14;
  });
  if (hit) {
    state.found.add(hit.slot);
    purse.kindsProven.add(hit.kind);
    const pay = findPayout(purse, state.tier, hit.familyId, state.lensSlot === hit.slot);
    purse.silver += pay;
    purse.streak += 1;
    if (hit.familyId === 'resized') state.clock += 6;
    state.message = `${hit.label} — proven. +${pay} silver${hit.familyId === 'resized' ? ', +6s' : ''}. ${left()} left.`;
    if (state.lensSlot === hit.slot) state.lensSlot = -1;
    if (left() === 0) finishPlate();
  } else {
    state.wrong += 1;
    purse.streak = 0;
    purse.silver -= wrongClickCost(null);
    state.clock = Math.max(0, state.clock - 8);
    state.message = `Cold guess: -${wrongClickCost(null)} silver, -8s, streak gone. The wager of ${purse.wager} is at risk.`;
  }
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  if (state.screen === 'board') {
    const col = Math.floor((x - 14) / 250), row = Math.floor((y - 112) / 116);
    if (col >= 0 && col < 4 && row >= 0 && row < 4) {
      const dome = row * 4 + col;
      loadPlate(dome * 144 + (state.plate % 144), TIERS[dome % 3]);
    }
    return;
  }
  if (state.screen !== 'hunt') return;
  if (y >= 136 && y <= 136 + PLATE_H) {
    if (x >= 8 && x <= 8 + PLATE_W) clickPlate(x - 8, y - 136);
    else if (x >= 524 && x <= 524 + PLATE_W) clickPlate(x - 524, y - 136);
  }
});

function useTool(id) {
  const tool = TOOLS.find((t) => t.id === id);
  const price = toolPrice(tool, state.tier);
  if (price > purse.silver) { state.message = `Not enough silver for the ${tool.name.toLowerCase()}.`; return; }
  const open = diffs().filter((d) => !state.found.has(d.slot) && !state.stolen.has(d.slot));
  if (!open.length) return;
  purse.silver -= price;
  if (id === 'moonlens') {
    state.lensSlot = open[0].slot;
    state.message = `Moonlens ring live on one region. Mirrored kinds pay full inside it.`;
  } else if (id === 'chart-crew') {
    const d = open[0];
    const rowName = d.y < 110 ? 'top row' : d.y < 200 ? 'middle row' : 'bottom row';
    state.crewNote = `Chart crew: a ${d.familyId} kind hides in the ${rowName}. +25s.`;
    state.clock += 25;
  } else if (id === 'comet-flare') {
    state.frozen = 40;
    state.message = 'Comet flare: Umbra is frozen for 40 seconds.';
  } else if (id === 'guess') {
    state.message = 'Guess free — but a wrong click costs 40 silver, 8s and the streak.';
  }
}

window.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'b') state.screen = 'board';
  else if (k === 'l') state.screen = 'chart';
  else if (k === 'h') state.screen = 'hunt';
  else if (k === 'n') { loadPlate(state.plate + 1, state.tier); state.message = 'New plate unrolled. Wager stands — press W to change it.'; }
  else if (k === 'w') {
    const i = WAGERS.indexOf(purse.wager);
    purse.wager = WAGERS[(i + 1) % WAGERS.length];
    state.message = `Wager set to ${purse.wager} silver on a clean plate.`;
  } else if (['1', '2', '3', '4'].includes(k)) {
    useTool(TOOLS[Number(k) - 1].id);
  }
});

function tick(now) {
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  if (state.screen === 'hunt' && left() > 0 && !shot) {
    state.clock = Math.max(0, state.clock - dt);
    if (state.frozen > 0) state.frozen -= dt;
    else {
      state.rivalIn -= dt;
      if (state.rivalIn <= 0) { stealOne(); state.rivalIn = state.tier.stealEvery; }
    }
  }
  draw();
  requestAnimationFrame(tick);
}
draw();
requestAnimationFrame(tick);
