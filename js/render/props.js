import { MB, hex, shade, mix } from '../engine/mesh.js';

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Smooth lofted surface along Z from stations [{ z, y, w, h, x, bevel, topCol, botCol }, ...]
function loftZ(m, stations, col, o = {}) {
  const n = stations.length;
  if (n < 2) return;
  const segs = o.segs || 8;
  const emi = o.emi || 0;
  const baseCol = hex(col);
  const topCol = o.topCol ? hex(o.topCol) : shade(baseCol, 1.12);
  const botCol = o.botCol ? hex(o.botCol) : shade(baseCol, 0.72);
  const sideCol = o.sideCol ? hex(o.sideCol) : baseCol;

  const ptAt = (st, a) => {
    const hw = st.w * 0.5;
    const hh = st.h * 0.5;
    const ca = Math.cos(a), sa = Math.sin(a);
    const bevel = st.bevel ?? 0.28;
    const exp = 2 / Math.max(0.15, bevel);
    const x = st.x ?? 0;
    const px = x + Math.sign(ca) * Math.pow(Math.abs(ca), 2 / exp) * hw;
    const py = st.y + Math.sign(sa) * Math.pow(Math.abs(sa), 2 / exp) * hh;
    return [px, py, st.z];
  };

  const colAt = (a) => {
    const s = Math.sin(a);
    if (s > 0.65) return topCol;
    if (s < -0.65) return botCol;
    return sideCol;
  };

  for (let i = 0; i < n - 1; i++) {
    const A = stations[i], B = stations[i + 1];
    for (let j = 0; j < segs; j++) {
      const a0 = (j / segs) * TAU;
      const a1 = ((j + 1) / segs) * TAU;
      const p00 = ptAt(A, a0), p10 = ptAt(A, a1);
      const p11 = ptAt(B, a1), p01 = ptAt(B, a0);
      const cA = colAt((a0 + a1) * 0.5);
      m.tri(p00, p10, p11, cA, cA, cA);
      m.tri(p00, p11, p01, cA, cA, cA);
      if (emi) {
        const idx = m.e.length - 6;
        for (let k = 0; k < 6; k++) m.e[idx + k] = emi;
      }
    }
  }

  if (o.capFront !== false) {
    const last = stations[n - 1];
    const ctr = [last.x ?? 0, last.y, last.z];
    const cc = shade(baseCol, 0.85);
    for (let j = 0; j < segs; j++) {
      const a0 = (j / segs) * TAU, a1 = ((j + 1) / segs) * TAU;
      m.tri(ctr, ptAt(last, a0), ptAt(last, a1), cc, cc, cc);
    }
  }
  if (o.capBack !== false) {
    const first = stations[0];
    const ctr = [first.x ?? 0, first.y, first.z];
    const cc = shade(baseCol, 0.7);
    for (let j = 0; j < segs; j++) {
      const a0 = (j / segs) * TAU, a1 = ((j + 1) / segs) * TAU;
      m.tri(ctr, ptAt(first, a1), ptAt(first, a0), cc, cc, cc);
    }
  }
}

// Smoothly oriented strut/bar between two 3D points `p0` and `p1`
function linkRod(m, p0, p1, r0, r1, col, seg = 8, emi = 0) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const L = Math.hypot(dx, dy, dz) || 1e-4;
  const mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5, mz = (p0[2] + p1[2]) * 0.5;
  const horiz = Math.hypot(dx, dz);
  const rx = Math.atan2(horiz, dy);
  const ry = Math.atan2(dx, dz);
  m.cyl(mx, my - L * 0.5, mz, r0 * 2, L, col, { rx, ry, top: clamp(r1 / Math.max(1e-4, r0), 0.1, 2.5), seg, emi });
}

// Helper for a rolling suitcase standing on y = 0 or resting on its back (`flat = true`)
function buildSuitcase(m, x, y, z, yaw, col, flat = false) {
  const dark = '#24262B', trim = shade(col, 0.72), hi = shade(col, 1.15);
  const cY = Math.cos(yaw), sY = Math.sin(yaw);
  const toWorld = (lx, ly, lz) => [
    x + lx * cY + lz * sY,
    y + ly,
    z - lx * sY + lz * cY,
  ];
  const triW = (a, b, c, ca, cb, cc, emi = 0) => {
    m.tri(toWorld(...a), toWorld(...b), toWorld(...c), ca, cb, cc);
    if (emi) {
      const idx = m.e.length - 3;
      for (let i = 0; i < 3; i++) m.e[idx + i] = emi;
    }
  };
  const loftCase = (stations, cMain) => {
    const segs = 8, hc = hex(cMain), ht = shade(hc, 1.12), hb = shade(hc, 0.72);
    const ring = (st, a) => {
      const ca = Math.cos(a), sa = Math.sin(a);
      const px = Math.sign(ca) * Math.pow(Math.abs(ca), 0.65) * (st.w * 0.5);
      const py = st.y + Math.sign(sa) * Math.pow(Math.abs(sa), 0.65) * (st.h * 0.5);
      return [px, py, st.z];
    };
    for (let i = 0; i < stations.length - 1; i++) {
      const A = stations[i], B = stations[i + 1];
      for (let j = 0; j < segs; j++) {
        const a0 = (j / segs) * TAU, a1 = ((j + 1) / segs) * TAU;
        const cA = Math.sin((a0 + a1) * 0.5) > 0.6 ? ht : Math.sin((a0 + a1) * 0.5) < -0.6 ? hb : hc;
        triW(ring(A, a0), ring(A, a1), ring(B, a1), cA, cA, cA);
        triW(ring(A, a0), ring(B, a1), ring(B, a0), cA, cA, cA);
      }
    }
  };

  if (flat) {
    loftCase([
      { z: -0.72, y: 0.30, w: 1.06, h: 0.56 },
      { z: 0.0, y: 0.31, w: 1.10, h: 0.58 },
      { z: 0.72, y: 0.30, w: 1.06, h: 0.56 },
    ], col);
    const pTop = toWorld(0, 0.60, 0);
    m.box(pTop[0], pTop[1], pTop[2], 0.46, 0.11, 0.22, dark, { ry: yaw });
  } else {
    // 4 small wheels grounded at y = 0
    for (const sx of [-0.38, 0.38]) for (const sz of [-0.18, 0.18]) {
      const wp = toWorld(sx, 0.08, sz);
      m.cyl(wp[0], wp[1] - 0.08, wp[2], 0.16, 0.12, dark, { axis: 'x', seg: 8 });
    }
    // Lofted upright suitcase shell resting directly on wheel brackets
    loftCase([
      { z: -0.28, y: 0.86, w: 1.04, h: 1.40 },
      { z: 0.0, y: 0.87, w: 1.08, h: 1.44 },
      { z: 0.28, y: 0.86, w: 1.04, h: 1.40 },
    ], col);
    // Retractable telescopic handle rails & grip bar anchored into top of case
    for (const sx of [-0.18, 0.18]) {
      const r0 = toWorld(sx, 1.54, -0.05), r1 = toWorld(sx, 1.88, -0.05);
      linkRod(m, r0, r1, 0.025, 0.025, trim, 6);
    }
    const hBar = toWorld(0, 1.89, -0.05);
    m.box(hBar[0], hBar[1], hBar[2], 0.44, 0.08, 0.09, dark, { ry: yaw });
    const tGrab = toWorld(0, 1.58, 0.10);
    m.box(tGrab[0], tGrab[1], tGrab[2], 0.36, 0.08, 0.10, dark, { ry: yaw });
  }
}

export function propMesh(kind, m = new MB()) {
  const metal = '#8D959E', dark = '#24272C', steel = '#5C636C', blue = '#2F68B8', glass = '#98C7E8';
  const orange = '#E8731C', white = '#F3F4F6', wood = '#7A5534', leaf = '#4E8A34', pineCol = '#356B31';

  switch (kind) {
    case 'jetbridge': {
      // Passenger boarding bridge: telescoping tunnel along +Z, wheeled support leg on y=0, rotunda/cab end
      const len = 18.0, zStart = -len * 0.5, zMid = zStart + len * 0.55, zEnd = zStart + len;
      loftZ(m, [
        { z: zStart, y: 3.9, w: 2.35, h: 2.35, bevel: 0.25 },
        { z: zMid - 0.3, y: 3.9, w: 2.35, h: 2.35, bevel: 0.25 },
        { z: zMid + 0.3, y: 3.9, w: 2.55, h: 2.50, bevel: 0.25 },
        { z: zEnd - 1.2, y: 3.9, w: 2.55, h: 2.50, bevel: 0.25 },
      ], '#B6C2CE', { segs: 8, topCol: blue, botCol: '#8C97A3' });

      // Blue roofline trim & side window strips along the tunnel
      m.box(0, 5.05, (zStart + zEnd - 1.2) * 0.5, 2.66, 0.28, len - 1.2, blue);
      for (const sx of [-1, 1]) {
        for (let z = zStart + 1.4; z < zEnd - 2.0; z += 2.2) {
          m.box(sx * 1.22, 3.85, z, 0.06, 0.85, 1.35, glass, { emi: 0.25 });
        }
      }

      // Rotunda / cab end at +Z
      m.cyl(0, 2.55, zEnd - 0.6, 3.2, 2.8, '#A3AFBB', { seg: 14 });
      m.cyl(0, 5.32, zEnd - 0.6, 3.42, 0.28, blue, { seg: 14 });

      // Wheeled support column grounded on y = 0 up to tunnel underside (y = 2.75)
      const legZ = zEnd - 2.2;
      m.box(0, 0.0, legZ, 1.9, 0.45, 1.2, dark);
      for (const sx of [-0.72, 0.72]) for (const sz of [-0.35, 0.35]) {
        m.cyl(sx, 0.0, legZ + sz, 0.42, 0.22, '#18191C', { axis: 'x', seg: 8 });
      }
      m.cyl(0, 0.42, legZ, 0.62, 2.45, steel, { seg: 10 });
      m.box(0, 2.65, legZ, 2.2, 0.25, 1.8, dark);
      break;
    }

    case 'uld': {
      // LD3 airline cargo container: base pallet + 4 casters + angled-corner aluminum body + door latch
      m.box(0, 0.0, 0, 2.2, 0.35, 2.6, '#55595F');
      for (const dx of [-0.82, 0.82]) for (const dz of [-0.95, 0.95]) {
        m.cyl(dx, 0.0, dz, 0.44, 0.24, '#1A1B1E', { axis: 'x', seg: 10 });
        m.cyl(dx, 0.22, dz, 0.14, 0.14, metal, { seg: 6 });
      }
      // Main cargo body lofted with angled upper-left (-X) LD3 contour along Z
      const uldStations = [
        { z: -1.15, y: 1.48, w: 1.82, h: 2.26, x: 0.16, bevel: 0.18 },
        { z: 0.0, y: 1.48, w: 1.84, h: 2.28, x: 0.16, bevel: 0.18 },
        { z: 1.15, y: 1.48, w: 1.82, h: 2.26, x: 0.16, bevel: 0.18 },
      ];
      loftZ(m, uldStations, '#C8CDD2', { segs: 8, topCol: '#D8DDE2', botCol: '#9EA5AE' });
      // Angled lower-left / upper-left chamfered cheek section on -X side
      m.wedge(-0.76, 0.35, 0, 0.56, 1.25, 2.30, '#C8CDD2', { ry: 0 });
      m.box(0.24, 1.20, 1.16, 1.38, 0.78, 0.05, orange);
      m.box(0.24, 1.52, 1.19, 0.22, 0.12, 0.06, steel);
      break;
    }

    case 'cone': {
      // Orange traffic cone with weighted square base & two reflective white bands
      m.box(0, 0.0, 0, 1.62, 0.16, 1.62, orange);
      m.box(0, 0.14, 0, 1.24, 0.08, 1.24, shade(orange, 0.85));
      m.cone(0, 0.20, 0, 1.18, 2.20, orange, { seg: 12 });
      m.cyl(0, 0.82, 0, 0.86, 0.26, white, { top: 0.84, seg: 12, emi: 0.25 });
      m.cyl(0, 1.45, 0, 0.62, 0.22, white, { top: 0.82, seg: 12, emi: 0.25 });
      break;
    }

    case 'fence': {
      // 10-unit-long airport chain-link fence section along X with posts, rails & barbed wire topping
      const L = 10.0, h = 5.4, halfL = L * 0.5;
      for (const px of [-halfL, 0, halfL]) {
        m.box(px, 0, 0, 0.24, h, 0.24, '#8A9096');
        m.cyl(px, h - 0.05, 0, 0.30, 0.14, steel, { seg: 8 });
      }
      for (const y of [0.35, 2.75, 5.15]) {
        m.box(0, y, 0, L, 0.13, 0.13, '#9AA0A6');
      }
      for (let x = -halfL + 0.6; x < halfL - 0.2; x += 1.0) {
        m.box(x, 0.35, 0, 0.045, 4.85, 0.045, '#6F767C');
      }
      for (const y of [1.55, 3.95]) {
        m.box(0, y, 0, L, 0.035, 0.035, '#6F767C');
      }
      // Angled barbed wire outrigger arms & twin strands on top
      for (const px of [-halfL, 0, halfL]) {
        linkRod(m, [px, h, 0], [px, h + 0.65, 0.55], 0.045, 0.045, '#8A9096', 6);
        linkRod(m, [px, h, 0], [px, h + 0.65, -0.55], 0.045, 0.045, '#8A9096', 6);
      }
      m.box(0, h + 0.62, 0.55, L, 0.03, 0.03, steel);
      m.box(0, h + 0.62, -0.55, L, 0.03, 0.03, steel);
      break;
    }

    case 'carousel': {
      // Baggage claim carousel: oval sloped belt with metal plates on a pedestal base
      const rx = 10.6, rz = 3.7, segs = 28;
      const baseCol = hex('#5B6066'), beltCol = hex('#2A2D33'), plateCol = hex('#8D959E');
      const skirtBot = shade(baseCol, 0.72);

      // Base skirt wall + inner support platform
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
        const p0b = [Math.cos(a0) * (rx - 0.3), 0, Math.sin(a0) * (rz - 0.3)];
        const p1b = [Math.cos(a1) * (rx - 0.3), 0, Math.sin(a1) * (rz - 0.3)];
        const p1t = [Math.cos(a1) * (rx - 0.1), 1.12, Math.sin(a1) * (rz - 0.1)];
        const p0t = [Math.cos(a0) * (rx - 0.1), 1.12, Math.sin(a0) * (rz - 0.1)];
        m.tri(p0b, p1b, p1t, skirtBot, skirtBot, skirtBot);
        m.tri(p0b, p1t, p0t, skirtBot, skirtBot, skirtBot);

        // Sloped conveyor belt ring from inner rim (y=1.28) to outer rim (y=1.14)
        const rInX = rx - 1.65, rInZ = rz - 1.35;
        const rOutX = rx + 0.35, rOutZ = rz + 0.35;
        const q0i = [Math.cos(a0) * rInX, 1.28, Math.sin(a0) * rInZ];
        const q1i = [Math.cos(a1) * rInX, 1.28, Math.sin(a1) * rInZ];
        const q1o = [Math.cos(a1) * rOutX, 1.14, Math.sin(a1) * rOutZ];
        const q0o = [Math.cos(a0) * rOutX, 1.14, Math.sin(a0) * rOutZ];
        const cSeg = (i % 2 === 0) ? beltCol : shade(beltCol, 1.25);
        m.tri(q0i, q1i, q1o, cSeg, cSeg, cSeg);
        m.tri(q0i, q1o, q0o, cSeg, cSeg, cSeg);
      }

      // Metal slat plates around belt perimeter
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * TAU;
        const px = Math.cos(a) * (rx - 0.65);
        const pz = Math.sin(a) * (rz - 0.50);
        const py = lerp(1.14, 1.28, 0.5);
        m.box(px, py, pz, 1.45, 0.08, 0.85, plateCol, { ry: -a, rx: 0.08 });
      }
      break;
    }

    case 'board': {
      // Flight departures display board: sturdy stand post, base flange, housing & glowing rows
      m.box(0, 0.0, 0, 1.3, 0.18, 1.3, steel);
      m.box(0, 0.16, 0, 0.56, 2.90, 0.56, '#3A3D42');
      loftZ(m, [
        { z: -0.26, y: 4.70, w: 7.0, h: 3.4, bevel: 0.18 },
        { z: 0.26, y: 4.70, w: 7.0, h: 3.4, bevel: 0.18 },
      ], '#1A1D22', { segs: 8, topCol: '#2A2F38', botCol: '#14171B' });
      for (let r = 0; r < 6; r++) {
        m.box(0, 3.25 + r * 0.50, 0.27, 6.4, 0.30, 0.05, r % 2 ? '#F2C230' : '#E8E8DE', { emi: 1.1 });
      }
      break;
    }

    case 'vending': {
      // Drink vending machine with base plinth, lofted cabinet & lit front display panel
      m.box(0, 0.0, 0, 2.86, 0.22, 2.82, dark);
      loftZ(m, [
        { z: -1.42, y: 2.52, w: 2.90, h: 4.64, bevel: 0.20 },
        { z: 1.42, y: 2.52, w: 2.90, h: 4.64, bevel: 0.20 },
      ], blue, { segs: 8, topCol: shade(blue, 1.15), botCol: shade(blue, 0.72) });
      m.box(-0.18, 1.35, 1.43, 2.05, 2.65, 0.08, glass, { emi: 0.65 });
      m.box(-0.18, 3.55, 1.43, 2.05, 0.75, 0.08, '#F2C230', { emi: 0.8 });
      m.box(1.05, 1.45, 1.43, 0.42, 0.55, 0.08, dark);
      break;
    }

    case 'stanchions': {
      // Row of 4 retractable-belt queue stanchions along X with weighted bases & belts
      const xs = [-6, -2, 2, 6];
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i];
        m.cyl(x, 0.0, 0, 0.82, 0.12, dark, { seg: 12 });
        m.cyl(x, 0.12, 0, 0.14, 1.88, '#B9BEC4', { seg: 10 });
        m.cyl(x, 1.98, 0, 0.20, 0.14, steel, { seg: 10 });
        if (i < xs.length - 1) {
          const xNext = xs[i + 1];
          m.box((x + xNext) * 0.5, 1.72, 0, (xNext - x) - 0.12, 0.11, 0.04, '#B53A33');
        }
      }
      break;
    }

    case 'planter': {
      // Airport indoor planter with rimmed basin & multi-lobed leafy shrub
      m.cyl(0, 0.0, 0, 2.20, 1.05, '#6E6A64', { seg: 14 });
      m.cyl(0, 1.02, 0, 2.34, 0.14, shade('#6E6A64', 1.18), { seg: 14 });
      m.cyl(0, 1.10, 0, 2.04, 0.08, '#3B2B1E', { seg: 12 });
      m.sph(0, 1.82, 0, 2.25, 1.75, 2.25, leaf, { lo: true });
      m.sph(0.48, 2.35, -0.25, 1.35, 1.25, 1.35, shade(leaf, 1.14), { lo: true });
      m.sph(-0.42, 2.15, 0.35, 1.25, 1.15, 1.25, shade(leaf, 0.88), { lo: true });
      break;
    }

    case 'bin': {
      // Airport trash/recycling bin with flanged lid & rim
      m.cyl(0, 0.0, 0, 0.92, 1.38, '#3A3F46', { seg: 12 });
      m.cyl(0, 1.36, 0, 1.02, 0.12, '#2A2D33', { seg: 12 });
      m.cyl(0, 1.47, 0, 0.72, 0.06, steel, { seg: 10 });
      break;
    }

    case 'suitcases': {
      // Small pile of rolling suitcases and a duffel bag grounded on y = 0
      buildSuitcase(m, -0.75, 0, 0.15, 0.28, '#3E6FB8', false);
      buildSuitcase(m, 0.65, 0, -0.10, -0.45, '#C9473B', false);
      buildSuitcase(m, 0.05, 0, 0.82, 1.15, '#E0B23A', true);
      // Duffel bag resting on ground beside the pile
      m.cyl(-0.15, 0.34, -0.72, 0.66, 1.48, '#2F4F7A', { axis: 'x', seg: 10 });
      m.sph(0.59, 0.34, -0.72, 0.24, 0.62, 0.64, shade('#2F4F7A', 0.82), { lo: true });
      m.sph(-0.89, 0.34, -0.72, 0.24, 0.62, 0.64, shade('#2F4F7A', 0.82), { lo: true });
      m.box(-0.15, 0.66, -0.72, 0.72, 0.08, 0.14, dark);
      break;
    }

    case 'seats': {
      // Row of 4 linked airport gate seats on a horizontal beam & legs
      m.box(0, 0.0, 0, 5.65, 0.12, 0.62, '#2E2E30');
      for (const lx of [-2.35, 2.35]) {
        m.box(lx, 0.0, 0, 0.16, 0.86, 0.16, '#5A5E66');
      }
      m.box(0, 0.80, 0, 5.55, 0.14, 0.16, '#5A5E66');
      for (let i = 0; i < 4; i++) {
        const x = -2.1 + i * 1.4;
        loftZ(m, [
          { z: -0.42, y: 0.92, w: 1.22, h: 0.18, bevel: 0.35 },
          { z: 0.42, y: 0.92, w: 1.22, h: 0.18, bevel: 0.35 },
        ], '#2F4F7A', { segs: 8, topCol: shade('#2F4F7A', 1.15), botCol: shade('#2F4F7A', 0.72) });
        m.box(x, 0.92, 0, 1.22, 0.18, 0.84, '#2F4F7A');
        m.box(x, 1.02, -0.44, 1.22, 1.02, 0.18, '#2F4F7A', { rx: -0.08 });
        m.box(x + 0.66, 0.98, 0, 0.10, 0.42, 0.96, '#5A5E66');
      }
      break;
    }

    case 'tree': {
      // Leafy deciduous tree with flared trunk & layered foliage crowns
      m.cone(0, 0.0, 0, 0.85, 2.35, wood, { top: 0.65, seg: 8 });
      m.sph(0, 3.25, 0, 4.10, 3.55, 4.10, leaf, { lo: true });
      m.sph(0.85, 4.15, -0.35, 2.75, 2.45, 2.75, shade(leaf, 1.14), { lo: true });
      m.sph(-0.75, 3.85, 0.45, 2.45, 2.25, 2.45, shade(leaf, 0.88), { lo: true });
      break;
    }

    case 'pine': {
      // Pine tree with trunk & tiered conical boughs overlapping cleanly
      m.cone(0, 0.0, 0, 0.76, 2.1, wood, { top: 0.55, seg: 8 });
      m.cone(0, 1.35, 0, 3.85, 2.55, pineCol, { seg: 10 });
      m.cone(0, 2.85, 0, 2.95, 2.35, mix(pineCol, '#FFFFFF', 0.08), { seg: 10 });
      m.cone(0, 4.25, 0, 1.95, 2.15, mix(pineCol, '#FFFFFF', 0.16), { seg: 10 });
      break;
    }

    default: {
      m.box(0, 0.0, 0, 1.0, 1.0, 1.0, metal);
      break;
    }
  }

  return m;
}