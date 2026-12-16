// Scene renderer: paints one observatory plate (492x330) into a canvas
// context. The left twin is the true painting; the right twin is Sister
// Umbra's forgery, with exactly the plate's 14 derived forgeries applied
// to the drawn objects — re-dyed, eclipsed away, mirrored, resized,
// drifted, miscounted or tilted. Scenery (starfield, nebula, rooftops,
// string lights) is seeded by the plate index and identical on both twins,
// so every visible difference is a catalogued, clickable forgery.

import { OBJECTS, seeded } from './catalogue.js';

export const PLATE_W = 492;
export const PLATE_H = 330;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width || 2; ctx.stroke();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

// One catalogued object, drawn at its home slot. `forge` is null on the
// true twin, or the family id on Umbra's twin.
function drawObject(ctx, obj, forge, plateIndex) {
  if (forge === 'eclipsed') return; // spirited away entirely
  const color = forge === 're-dyed' ? obj.alt : obj.hue;
  ctx.save();
  ctx.translate(obj.x, obj.y);
  if (forge === 'drifted') ctx.translate(20, -13);
  if (forge === 'mirrored') ctx.scale(-1, 1);
  if (forge === 'resized') { const s = (plateIndex + obj.x) % 2 ? 1.34 : 0.62; ctx.scale(s, s); }
  if (forge === 'tilted') ctx.rotate(0.5);
  const r = obj.r;
  switch (obj.id) {
    case 'ringed-planet': {
      circle(ctx, 0, 0, r * 0.72, color);
      ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, -4, r * 0.55, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.save(); ctx.rotate(-0.32);
      ctx.beginPath(); ctx.ellipse(0, 4, r * 1.25, r * 0.34, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#f4e3b2'; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 4, r * 1.25, r * 0.34, 0, 0, Math.PI);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
      ctx.restore();
      break;
    }
    case 'crescent-moon': {
      circle(ctx, 0, 0, r * 0.85, color);
      circle(ctx, r * 0.52, -r * 0.34, r * 0.6, 'rgba(35,42,92,0.85)');
      star(ctx, r * 0.55, r * 0.5, 7, '#ffe9a8');
      break;
    }
    case 'comet': {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(6, -4 + i * 3);
        ctx.lineTo(-r * 1.35, -r * 0.75 + i * 8);
        ctx.strokeStyle = `rgba(150,210,255,${0.75 - i * 0.13})`;
        ctx.lineWidth = 4 - i * 0.5; ctx.stroke();
      }
      circle(ctx, 10, 2, r * 0.5, color);
      circle(ctx, 6, -3, r * 0.2, '#ffffff');
      break;
    }
    case 'red-planet': case 'teal-planet': {
      circle(ctx, 0, 0, r * 0.82, color);
      circle(ctx, -r * 0.3, -r * 0.25, r * 0.22, 'rgba(255,255,255,0.35)');
      circle(ctx, r * 0.35, r * 0.3, r * 0.16, 'rgba(0,0,0,0.22)');
      circle(ctx, r * 0.1, r * 0.55, r * 0.12, 'rgba(0,0,0,0.18)');
      ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0.4, 2.2);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3; ctx.stroke();
      break;
    }
    case 'star-lantern': {
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(0, -r * 0.55); ctx.stroke();
      poly(ctx, [[-r * 0.55, -r * 0.4], [r * 0.55, -r * 0.4], [r * 0.38, r * 0.75], [-r * 0.38, r * 0.75]], 'rgba(60,44,20,0.9)');
      star(ctx, 0, r * 0.12, r * 0.52, color);
      ring(ctx, 0, r * 0.12, r * 0.68, 'rgba(255,215,106,0.55)', 3);
      break;
    }
    case 'brass-telescope': {
      ctx.save(); ctx.rotate(-0.62);
      ctx.fillStyle = color; ctx.fillRect(-r * 1.05, -7, r * 2.1, 14);
      ctx.fillStyle = '#8a5a24'; ctx.fillRect(r * 0.75, -9, 10, 18);
      ctx.fillStyle = '#5c3d18'; ctx.fillRect(-r * 1.05, -5, 8, 10);
      circle(ctx, r * 0.15, 0, 8, '#e8c98a');
      ctx.restore();
      ctx.strokeStyle = '#6a4a22'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-16, r * 1.05);
      ctx.moveTo(0, 6); ctx.lineTo(16, r * 1.05); ctx.moveTo(0, 6); ctx.lineTo(0, r * 1.05); ctx.stroke();
      break;
    }
    case 'observatory-dome': {
      ctx.fillStyle = '#4a5578'; ctx.fillRect(-r * 0.95, r * 0.25, r * 1.9, r * 0.85);
      ctx.beginPath(); ctx.arc(0, r * 0.28, r * 0.95, Math.PI, 0);
      ctx.fillStyle = color; ctx.fill();
      ctx.fillStyle = '#10142e'; ctx.fillRect(-5, -r * 0.95, 12, r * 0.8);
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(-r * 0.62, r * 0.55, 11, 13); ctx.fillRect(r * 0.4, r * 0.55, 11, 13);
      circle(ctx, 0, -r * 1.02, 5, '#ffd76a');
      break;
    }
    case 'armillary': {
      ring(ctx, 0, -4, r * 0.8, color, 4);
      ctx.save(); ctx.translate(0, -4); ctx.rotate(0.7);
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r * 0.32, 0, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(0, -4); ctx.rotate(-0.7);
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r * 0.32, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      circle(ctx, 0, -4, 7, '#ffd76a');
      ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, r * 0.72); ctx.lineTo(0, r * 1.02);
      ctx.moveTo(-r * 0.6, r * 1.08); ctx.lineTo(r * 0.6, r * 1.08); ctx.stroke();
      break;
    }
    case 'hourglass': {
      poly(ctx, [[-r * 0.62, -r * 0.95], [r * 0.62, -r * 0.95], [r * 0.16, 0], [r * 0.62, r * 0.95], [-r * 0.62, r * 0.95], [-r * 0.16, 0]], 'rgba(190,220,255,0.28)');
      poly(ctx, [[-r * 0.45, -r * 0.8], [r * 0.45, -r * 0.8], [0, -r * 0.12]], color);
      poly(ctx, [[-r * 0.5, r * 0.82], [r * 0.5, r * 0.82], [0, r * 0.3]], color);
      ctx.fillStyle = '#8a6a3a';
      ctx.fillRect(-r * 0.75, -r * 1.08, r * 1.5, 7); ctx.fillRect(-r * 0.75, r * 0.98, r * 1.5, 7);
      break;
    }
    case 'astrolabe': {
      circle(ctx, 0, 2, r * 0.85, color);
      ring(ctx, 0, 2, r * 0.62, 'rgba(16,20,52,0.75)', 3);
      ring(ctx, 0, 2, r * 0.38, 'rgba(255,255,255,0.6)', 2);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        circle(ctx, Math.cos(a) * r * 0.72, 2 + Math.sin(a) * r * 0.72, 2.4, '#10142e');
      }
      ctx.save(); ctx.translate(0, 2); ctx.rotate(-0.6);
      ctx.fillStyle = '#10142e'; ctx.fillRect(-3, -r * 0.8, 6, r * 1.6); ctx.restore();
      circle(ctx, 0, 2, 6, '#ffd76a');
      ring(ctx, 0, -r * 0.98, 7, color, 4);
      break;
    }
    case 'owl': {
      ctx.strokeStyle = '#5c4030'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-r * 1.1, r * 0.95); ctx.quadraticCurveTo(0, r * 0.7, r * 1.1, r * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.82, 0, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, r * 0.32, r * 0.42, r * 0.45, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8d9c0'; ctx.fill();
      poly(ctx, [[-r * 0.55, -r * 0.62], [-r * 0.3, -r * 1.0], [-r * 0.12, -r * 0.66]], color);
      poly(ctx, [[r * 0.55, -r * 0.62], [r * 0.3, -r * 1.0], [r * 0.12, -r * 0.66]], color);
      circle(ctx, -r * 0.26, -r * 0.32, r * 0.2, '#ffffff');
      circle(ctx, r * 0.26, -r * 0.32, r * 0.2, '#ffffff');
      circle(ctx, -r * 0.26, -r * 0.32, r * 0.1, '#10142e');
      circle(ctx, r * 0.26, -r * 0.32, r * 0.1, '#10142e');
      poly(ctx, [[-5, -r * 0.08], [5, -r * 0.08], [0, r * 0.08]], '#e8a33d');
      break;
    }
    case 'cottage': {
      ctx.fillStyle = color; ctx.fillRect(-r * 0.8, -r * 0.1, r * 1.6, r * 1.05);
      poly(ctx, [[-r * 1.0, -r * 0.08], [0, -r * 0.95], [r * 1.0, -r * 0.08]], '#7a3b4f');
      ctx.fillStyle = '#5c4030'; ctx.fillRect(r * 0.42, -r * 0.85, 10, r * 0.55);
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(-r * 0.58, r * 0.18, 13, 15); ctx.fillRect(r * 0.3, r * 0.18, 13, 15);
      ctx.fillStyle = '#6a4a8c'; ctx.fillRect(-7, r * 0.35, 15, r * 0.6);
      circle(ctx, r * 0.55, -r * 1.02, 5, 'rgba(255,255,255,0.7)');
      circle(ctx, r * 0.68, -r * 1.22, 7, 'rgba(255,255,255,0.5)');
      break;
    }
    case 'pine': {
      ctx.fillStyle = '#5c4030'; ctx.fillRect(-4, r * 0.55, 8, r * 0.55);
      poly(ctx, [[-r * 0.85, r * 0.7], [0, -r * 0.35], [r * 0.85, r * 0.7]], color);
      poly(ctx, [[-r * 0.68, r * 0.15], [0, -r * 0.85], [r * 0.68, r * 0.15]], color);
      poly(ctx, [[-r * 0.48, -r * 0.35], [0, -r * 1.2], [r * 0.48, -r * 0.35]], color);
      star(ctx, 0, -r * 1.28, 7, '#ffd76a');
      circle(ctx, -r * 0.35, r * 0.35, 4, '#ff8ca0'); circle(ctx, r * 0.3, r * 0.05, 4, '#ffd76a');
      circle(ctx, r * 0.12, r * 0.55, 4, '#8ad4ff');
      break;
    }
    case 'roof-cat': {
      poly(ctx, [[-r * 1.1, r * 0.95], [0, r * 0.35], [r * 1.1, r * 0.95]], '#4a3b5c');
      ctx.beginPath(); ctx.ellipse(-2, r * 0.28, r * 0.55, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      circle(ctx, r * 0.42, -r * 0.12, r * 0.34, color);
      poly(ctx, [[r * 0.18, -r * 0.34], [r * 0.26, -r * 0.68], [r * 0.42, -r * 0.4]], color);
      poly(ctx, [[r * 0.5, -r * 0.4], [r * 0.66, -r * 0.68], [r * 0.72, -r * 0.3]], color);
      ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.5, r * 0.35);
      ctx.quadraticCurveTo(-r * 1.0, r * 0.1, -r * 0.85, -r * 0.5); ctx.stroke();
      circle(ctx, r * 0.52, -r * 0.16, 3.4, '#ffd76a');
      break;
    }
    case 'star-atlas': {
      poly(ctx, [[0, -r * 0.7], [-r * 0.95, -r * 0.45], [-r * 0.95, r * 0.75], [0, r * 0.5]], '#f4ecd8');
      poly(ctx, [[0, -r * 0.7], [r * 0.95, -r * 0.45], [r * 0.95, r * 0.75], [0, r * 0.5]], '#e8dcbc');
      ctx.strokeStyle = color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(0, r * 0.5); ctx.stroke();
      const pts = [[-0.6, -0.25], [-0.35, 0.05], [-0.62, 0.35], [0.3, -0.2], [0.58, 0.12], [0.34, 0.38]];
      ctx.strokeStyle = 'rgba(90,70,160,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * r, py * r) : ctx.moveTo(px * r, py * r)));
      ctx.stroke();
      pts.forEach(([px, py]) => star(ctx, px * r, py * r, 5, color));
      break;
    }
    case 'weathervane': {
      ctx.strokeStyle = color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, -r * 0.9); ctx.lineTo(0, r * 1.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.85, -r * 0.55); ctx.lineTo(r * 0.85, -r * 0.55); ctx.stroke();
      poly(ctx, [[r * 0.85, -r * 0.55], [r * 0.45, -r * 0.78], [r * 0.45, -r * 0.32]], color);
      poly(ctx, [[-r * 0.85, -r * 0.55], [-r * 0.5, -r * 0.85], [-r * 0.38, -r * 0.55], [-r * 0.5, -r * 0.25]], '#e8a33d');
      circle(ctx, 0, -r * 0.55, 7, '#ffd76a');
      ctx.fillStyle = color; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('N', 0, -r * 1.0);
      poly(ctx, [[-r * 0.7, r * 1.08], [0, r * 0.55], [r * 0.7, r * 1.08]], '#4a3b5c');
      break;
    }
    case 'crystal-ball': {
      circle(ctx, 0, -r * 0.18, r * 0.78, 'rgba(168,216,234,0.35)');
      ring(ctx, 0, -r * 0.18, r * 0.78, color, 3);
      star(ctx, -r * 0.2, -r * 0.35, 8, '#ffffff');
      star(ctx, r * 0.3, r * 0.05, 6, color);
      circle(ctx, r * 0.05, -r * 0.55, 3.5, '#ffffff');
      poly(ctx, [[-r * 0.55, r * 0.95], [r * 0.55, r * 0.95], [r * 0.35, r * 0.45], [-r * 0.35, r * 0.45]], '#6a4a8c');
      ctx.fillStyle = '#ffd76a'; ctx.fillRect(-r * 0.62, r * 0.92, r * 1.24, 6);
      break;
    }
    default: circle(ctx, 0, 0, r * 0.7, color);
  }
  // Orbiting sparks: three on the true painting. A miscounted forgery
  // carries six — the count itself is the difference, drawn in plain sight.
  const sparks = forge === 'miscounted' ? 6 : 3;
  for (let i = 0; i < sparks; i++) {
    const a = (i / sparks) * Math.PI * 2 - Math.PI / 2;
    star(ctx, Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18, 5, '#ffe9a8');
  }
  ctx.restore();
}

// Paint a full plate. `forgeries` maps objectId -> familyId (empty for the
// true twin). `variant` shifts the sky palette per dome so the 2,304
// plates do not all wear the same night.
export function paintPlate(ctx, plateIndex, forgeries) {
  const rnd = seeded(plateIndex * 7919 + 104729);
  const skies = [
    ['#10142e', '#232a5c', '#3a2a6c'], ['#0c1a2e', '#173a5c', '#2a5c6c'],
    ['#1a1030', '#33205c', '#5c2a5c'], ['#0e1428', '#1c2a52', '#274a6c'],
  ];
  const [top, mid, low] = skies[plateIndex % skies.length];
  const grad = ctx.createLinearGradient(0, 0, 0, PLATE_H);
  grad.addColorStop(0, top); grad.addColorStop(0.55, mid); grad.addColorStop(1, low);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PLATE_W, PLATE_H);

  // Nebula washes and starfield — seeded, identical on both twins.
  for (let i = 0; i < 6; i++) {
    const nx = rnd() * PLATE_W, ny = rnd() * PLATE_H * 0.7, nr = 50 + rnd() * 90;
    const ng = ctx.createRadialGradient(nx, ny, 4, nx, ny, nr);
    const tint = ['rgba(122,74,140,', 'rgba(63,167,160,', 'rgba(217,95,138,'][i % 3];
    ng.addColorStop(0, `${tint}0.34)`); ng.addColorStop(1, `${tint}0)`);
    ctx.fillStyle = ng; ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
  }
  for (let i = 0; i < 150; i++) {
    const sx = rnd() * PLATE_W, sy = rnd() * (PLATE_H - 46);
    const sr = rnd() * 1.9 + 0.5;
    ctx.fillStyle = `rgba(255,244,214,${0.35 + rnd() * 0.65})`;
    ctx.fillRect(sx, sy, sr, sr);
    if (rnd() > 0.93) star(ctx, sx, sy, 5, 'rgba(255,233,168,0.9)');
  }

  // Arched observatory window mullions over the whole plate.
  ctx.strokeStyle = 'rgba(216,190,140,0.20)'; ctx.lineWidth = 5;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo((PLATE_W / 4) * i, 0); ctx.lineTo((PLATE_W / 4) * i, PLATE_H); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(PLATE_W / 2, PLATE_H + 130, PLATE_W * 0.62, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();

  // Rooftop skyline along the foot of the plate, lit windows, chimneys.
  const roofRnd = seeded(plateIndex * 31 + 7);
  ctx.fillStyle = '#141a38';
  let rx = -6;
  while (rx < PLATE_W + 10) {
    const rw = 44 + roofRnd() * 40, rh = 26 + roofRnd() * 30;
    ctx.fillRect(rx, PLATE_H - rh, rw, rh);
    poly(ctx, [[rx - 3, PLATE_H - rh], [rx + rw / 2, PLATE_H - rh - 16], [rx + rw + 3, PLATE_H - rh]], '#1d2447');
    for (let wy = PLATE_H - rh + 8; wy < PLATE_H - 8; wy += 13) {
      for (let wx = rx + 6; wx < rx + rw - 8; wx += 14) {
        if (roofRnd() > 0.42) { ctx.fillStyle = '#ffd76a'; ctx.fillRect(wx, wy, 6, 8); ctx.fillStyle = '#141a38'; }
      }
    }
    rx += rw + 3;
  }

  // String lights sagging across the top — festival of the observatory.
  for (let s = 0; s < 3; s++) {
    const y0 = 8 + s * 7, sag = 26 + s * 9;
    ctx.strokeStyle = 'rgba(216,190,140,0.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(PLATE_W / 2, y0 + sag * 2, PLATE_W + 6, y0); ctx.stroke();
    const bulbs = ['#ffd76a', '#ff8ca0', '#8ad4ff', '#8affc1'];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const bx = -6 + t * (PLATE_W + 12);
      const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      circle(ctx, bx, by + 4, 3.4, bulbs[(i + s) % 4]);
    }
  }

  // The 18 catalogued objects last, so forgeries sit on top of scenery.
  for (const obj of OBJECTS) drawObject(ctx, obj, forgeries[obj.id] || null, plateIndex);
}
