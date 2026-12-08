import { MB, hex, shade, mix } from '../engine/mesh.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Oriented strut/cylinder between 3D points `p0` and `p1` using `m.cyl`
function linkRod(m, p0, p1, r0, r1, col, seg = 6, emi = 0) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
  const L = Math.hypot(dx, dy, dz) || 1e-4;
  const mx = (p0[0] + p1[0]) * 0.5, my = (p0[1] + p1[1]) * 0.5, mz = (p0[2] + p1[2]) * 0.5;
  const horiz = Math.hypot(dx, dz);
  const rx = Math.atan2(horiz, dy);
  const ry = Math.atan2(dx, dz);
  m.cyl(mx, my - L * 0.5, mz, r0 * 2, L, col, {
    rx,
    ry,
    top: clamp(r1 / Math.max(1e-4, r0), 0.1, 2.5),
    seg,
    emi,
  });
}

// Helper for a simple parked/crashed car on y = 0
function addVehicle(m, x, z, yaw, bodyCol, o = {}) {
  const cY = Math.cos(yaw), sY = Math.sin(yaw);
  const toW = (lx, ly, lz) => [x + lx * cY + lz * sY, ly, z - lx * sY + lz * cY];
  const rx = o.rx || 0, rz = o.rz || 0, tireCol = '#18191c', glassCol = '#7fa9c7';

  for (const wx of [-1.22, 1.22]) {
    for (const wz of [-1.65, 1.65]) {
      const wp = toW(wx, 0, wz);
      m.cyl(wp[0], wp[1], wp[2], 0.72, 0.36, tireCol, { axis: 'x', ry: yaw, seg: 8 });
    }
  }
  const ch = toW(0, 0.42, 0);
  m.box(ch[0], ch[1], ch[2], 2.32, 0.68, 4.65, bodyCol, { ry: yaw, rx, rz });
  const hd = toW(0, 1.06, 1.32);
  m.box(hd[0], hd[1], hd[2], 2.12, 0.36, 1.62, bodyCol, { ry: yaw, rx: rx + 0.08, rz });
  const tr = toW(0, 1.06, -1.52);
  m.box(tr[0], tr[1], tr[2], 2.08, 0.36, 1.32, bodyCol, { ry: yaw, rx: rx - 0.06, rz });
  const rf = toW(0, 1.42, -0.05);
  m.box(rf[0], rf[1], rf[2], 1.90, 0.44, 1.82, shade(bodyCol, 0.9), { ry: yaw, rx, rz });
  const gl = toW(0, 1.22, -0.05);
  m.box(gl[0], gl[1], gl[2], 1.94, 0.32, 1.62, glassCol, { ry: yaw, rx, rz, emi: o.emi || 0.15 });
}

// Helper for a folding cot on y = 0
function addCot(m, x, z, yaw, clothCol) {
  const cY = Math.cos(yaw), sY = Math.sin(yaw);
  const p = (lx, ly, lz) => [x + lx * cY + lz * sY, ly, z - lx * sY + lz * cY];
  for (const lx of [-0.52, 0.52]) {
    for (const lz of [-1.1, 1.1]) {
      const a = p(lx, 0, lz), b = p(lx, 0.65, lz);
      linkRod(m, a, b, 0.045, 0.045, '#5c636c', 5);
    }
  }
  const deck = p(0, 0.65, 0);
  m.box(deck[0], deck[1], deck[2], 1.28, 0.12, 2.65, clothCol, { ry: yaw });
  const pil = p(0, 0.77, -0.92);
  m.box(pil[0], pil[1], pil[2], 0.82, 0.14, 0.46, '#f3f4f6', { ry: yaw });
}

// Helper for a small pitched tent on y = 0
function addSmallTent(m, x, z, yaw, w, h, d, col) {
  const cY = Math.cos(yaw), sY = Math.sin(yaw);
  const p = (lx, ly, lz) => [x + lx * cY + lz * sY, ly, z - lx * sY + lz * cY];
  const flr = p(0, 0, 0);
  m.box(flr[0], flr[1], flr[2], w, 0.08, d, shade(col, 0.75), { ry: yaw });
  const wd = p(0, 0.08, 0);
  m.wedge(wd[0], wd[1], wd[2], w, h, d, col, { ry: yaw });
}

export function propMesh4B(kind, m = new MB()) {
  const hullWhite = '#e8ecf0';
  const hullStripe = '#2f68b8';
  const hullDark = '#3a3f46';
  const scorch = '#1a1817';
  const ember = '#ff5a1f';
  const od = '#4b5320';
  const odLight = '#5e6829';
  const odDark = '#343a16';
  const sand = '#b8a074';
  const steel = '#5c636c';
  const metal = '#8d959e';
  const dark = '#24272c';
  const concrete = '#8c9096';
  const concreteDark = '#5d6168';
  const dirt = '#785c3e';
  const dirtDark = '#59422b';
  const mud = '#473625';
  const grass = '#558b34';
  const grassLight = '#669e40';
  const grassDark = '#3f6e25';
  const water = '#3b6e8c';
  const oil = '#191b1f';
  const tarpBlue = '#2c5d8a';
  const canvas = '#d8d2c6';
  const redCross = '#c9473b';
  const copWhite = '#f3f4f6';
  const copBlue = '#24477a';
  const amber = '#f2c230';
  const wood = '#7a5534';

  switch (kind) {
    // ================= OUTBREAK SCENES =================

    case 'crashedairliner': {
      // Broken airliner fuselage section with a wing stub, torn edges, scorch & debris
      m.disc(0, 2.2, 1.8, 0.02, scorch, 14);
      // Main fuselage cylinder tilted slightly on ground
      m.cyl(0, 1.95, -0.6, 5.2, 16.5, hullWhite, { axis: 'z', rx: 0.08, rz: -0.14, seg: 12 });
      m.box(0, 4.35, -0.6, 1.4, 0.28, 14.5, hullStripe, { rx: 0.08, rz: -0.14, emi: 0.2 });
      // Torn jagged nose/breach collar & broken fuselage fragment lying aside
      m.cyl(0, 2.05, 8.2, 4.9, 1.6, hullDark, { axis: 'z', rx: 0.14, rz: -0.18, seg: 10 });
      m.cyl(5.8, 1.15, 5.4, 4.2, 5.2, hullWhite, { axis: 'z', ry: 0.72, rz: 0.35, seg: 10 });
      // Right-side wing stub (+X) grounded/tilted with engine pod
      linkRod(m, [2.2, 1.65, 0.8], [11.5, 0.45, -1.8], 1.35, 0.55, metal, 6);
      m.cyl(6.8, 0.42, 0.85, 1.45, 2.6, hullDark, { axis: 'z', ry: 0.25, seg: 8 });
      // Scattered debris & smoldering ember
      m.box(-4.2, 0, 4.8, 1.8, 0.55, 1.2, metal, { ry: 0.4, rz: 0.15 });
      m.box(3.5, 0, 7.2, 1.4, 0.45, 1.1, hullWhite, { ry: -0.5, rx: -0.12 });
      m.sph(1.2, 0.55, 4.5, 1.1, 0.32, 1.1, ember, { tiny: true, emi: 1.4 });
      break;
    }

    case 'fob': {
      // Small army forward base: 2 tents, HESCO wall corner, sandbags & crates
      addSmallTent(m, -5.5, -4.5, 0.35, 6.2, 3.2, 7.2, od);
      addSmallTent(m, 5.5, -4.5, -0.35, 6.2, 3.2, 7.2, odLight);
      // L-shaped HESCO barrier corner along -X and +Z perimeter
      m.box(-3.5, 0, 6.2, 7.2, 1.8, 1.7, sand);
      m.box(-7.2, 0, 2.5, 1.7, 1.8, 7.4, sand);
      m.box(-3.5, 0.9, 6.2, 7.25, 1.84, 1.74, steel);
      m.box(-7.2, 0.9, 2.5, 1.74, 1.84, 7.45, steel);
      // Sandbags & supply crates near center
      m.sph(1.2, 0.2, 4.5, 1.2, 0.4, 0.7, sand, { lo: true });
      m.box(3.6, 0, 3.2, 1.8, 1.2, 1.4, odDark);
      m.box(3.8, 1.2, 3.1, 1.4, 1.0, 1.1, od);
      break;
    }

    case 'carpileup': {
      // 4 crashed cars piled at angles around center
      addVehicle(m, -2.4, 2.6, 0.45, '#4a5564', { rx: 0.08, rz: -0.06 });
      addVehicle(m, 2.5, 2.1, -0.65, '#8c3b36', { rx: -0.10, rz: 0.09 });
      addVehicle(m, -1.8, -2.8, 2.35, '#3b5978', { rx: 0.12, rz: 0.11 });
      addVehicle(m, 2.6, -2.6, -2.15, '#c2b280', { rx: -0.08, rz: -0.10 });
      break;
    }

    case 'burnedhangar': {
      // Burned-out hangar shell with collapsed roof beams & scorched floor
      const w = 64, d = 46, h = 15;
      m.disc(0, 0, 28, 0.02, scorch, 16);
      m.box(-w * 0.5 + 1.2, 0, 0, 2.4, h, d, scorch);
      m.box(w * 0.5 - 1.2, 0, 0, 2.4, h, d, scorch);
      m.box(0, 0, -d * 0.5 + 1.0, w, h * 0.85, 2.0, scorch);
      // Partial remaining arch rib & collapsed roof beams draped down
      m.arch(0, h, -d * 0.5 + 2.0, w, 9.0, 3.2, steel);
      linkRod(m, [-28, h, -8], [-8, 1.2, 6], 0.35, 0.28, steel, 6);
      linkRod(m, [26, h, -12], [6, 1.8, -2], 0.35, 0.28, steel, 6);
      linkRod(m, [-16, h, 14], [4, 0.8, 16], 0.32, 0.25, dark, 6);
      m.sph(0, 0.5, 2, 2.2, 0.45, 2.2, ember, { tiny: true, emi: 1.2 });
      break;
    }

    case 'refugeecamp': {
      // Cluster of small tents, cots, supply boxes & tarp shelter
      addSmallTent(m, -5.2, -3.5, 0.4, 4.4, 2.4, 5.2, tarpBlue);
      addSmallTent(m, 4.8, -3.8, -0.5, 4.4, 2.4, 5.2, canvas);
      addSmallTent(m, -4.5, 4.2, 1.1, 3.8, 2.1, 4.4, canvas);
      // Tarp canopy on poles at (+3.8, 0, +3.2)
      for (const px of [1.8, 5.8]) {
        for (const pz of [1.4, 5.0]) {
          m.cyl(px, 0, pz, 0.10, 2.5, wood, { seg: 6 });
        }
      }
      m.box(3.8, 2.5, 3.2, 4.4, 0.12, 4.0, tarpBlue);
      addCot(m, 3.2, 2.8, 0.2, canvas);
      addCot(m, 4.6, 3.4, 0.2, canvas);
      m.box(0.2, 0, 0.5, 1.5, 1.1, 1.2, wood);
      m.box(0.4, 1.1, 0.4, 1.1, 0.85, 0.95, sand);
      break;
    }

    case 'triagearea': {
      // Medical triage area with cots, IV stands & medical tent
      addSmallTent(m, 0, -4.8, 0, 7.6, 3.6, 6.4, canvas);
      m.box(0, 3.0, -1.55, 1.2, 0.35, 0.08, redCross, { emi: 0.4 });
      m.box(0, 3.0, -1.55, 0.35, 1.2, 0.08, redCross, { emi: 0.4 });
      addCot(m, -3.4, 1.5, 0.1, canvas);
      addCot(m, 0.0, 1.5, -0.1, canvas);
      addCot(m, 3.4, 1.5, 0.15, canvas);
      // IV stands beside cots
      for (const ix of [-2.4, 1.0, 4.4]) {
        m.disc(ix, 0, 1.5, 0.45, 0.06, steel, 8);
        m.cyl(ix, 0.06, 1.5, 0.06, 2.4, metal, { seg: 6 });
        m.box(ix, 2.25, 1.5, 0.24, 0.36, 0.14, hullWhite, { emi: 0.35 });
      }
      break;
    }

    case 'roadblock': {
      // Police roadblock with 2 cop cars & barriers
      addVehicle(m, -4.8, -1.2, 0.35, copWhite, { emi: 0.25 });
      addVehicle(m, 4.8, -1.2, -0.35, copWhite, { emi: 0.25 });
      // Lightbars on cop car roofs
      m.box(-4.8, 1.68, -0.1, 1.35, 0.22, 0.36, copBlue, { ry: 0.35, emi: 1.4 });
      m.box(4.8, 1.68, -0.1, 1.35, 0.22, 0.36, redCross, { ry: -0.35, emi: 1.4 });
      // Jersey barriers blocking road across X
      for (const bx of [-2.2, 2.2]) {
        m.box(bx, 0, 2.6, 4.2, 1.35, 1.05, concrete);
        m.box(bx, 1.25, 3.15, 0.42, 0.16, 0.06, amber, { emi: 0.5 });
      }
      break;
    }

    // ================= GROUND DETAIL (y = 0, ~0.02 high) =================

    case 'dirtpath': {
      // Dirt path segment decal along Z (~0.02 high)
      m.strip(-0.4, -4.5, 0.4, 4.5, 3.2, 0.02, dirt);
      m.strip(0.0, -4.2, 0.2, 4.2, 1.8, 0.022, dirtDark);
      break;
    }

    case 'tiretracks': {
      // Muddy tire track decal along Z (~0.02 high)
      m.strip(-1.15, -4.5, -1.15, 4.5, 0.72, 0.02, mud);
      m.strip(1.15, -4.5, 1.15, 4.5, 0.72, 0.02, mud);
      m.strip(-1.15, -4.2, -1.15, 4.2, 0.32, 0.022, dirtDark);
      m.strip(1.15, -4.2, 1.15, 4.2, 0.32, 0.022, dirtDark);
      break;
    }

    case 'puddle': {
      // Water puddle decal on y = 0 (~0.02 high)
      m.disc(0, 0, 2.4, 0.02, water, 14);
      m.disc(0.85, 0.55, 1.45, 0.021, mix(water, '#7ab8d9', 0.35), 12);
      m.disc(-0.75, -0.45, 1.25, 0.021, water, 10);
      break;
    }

    case 'crackedpave': {
      // Cracked pavement patch decal (~0.02 high)
      m.disc(0, 0, 2.6, 0.02, concrete, 12);
      m.strip(-2.1, -0.4, 2.2, 0.5, 0.14, 0.022, dark);
      m.strip(-0.3, -2.0, 0.4, 2.1, 0.12, 0.022, dark);
      m.strip(-1.4, 1.2, 1.5, -1.1, 0.10, 0.022, concreteDark);
      break;
    }

    case 'oilstain': {
      // Oil stain decal (~0.02 high)
      m.disc(0, 0, 1.85, 0.02, oil, 14);
      m.disc(0.65, -0.35, 1.05, 0.021, shade(oil, 1.3), 10);
      m.disc(-0.55, 0.45, 0.92, 0.021, oil, 10);
      break;
    }

    case 'scorchmark': {
      // Burn / scorch mark decal (~0.02 high)
      m.disc(0, 0, 2.8, 0.02, scorch, 14);
      m.disc(-0.7, 0.5, 1.65, 0.021, dark, 12);
      m.disc(0.8, -0.4, 1.45, 0.021, scorch, 10);
      break;
    }

    case 'ditch': {
      // Drainage ditch segment along Z with concrete culvert pipe at center
      m.box(-2.4, 0, 0, 1.8, 0.25, 8.0, dirtDark);
      m.box(2.4, 0, 0, 1.8, 0.25, 8.0, dirtDark);
      m.box(0, 0, 0, 3.2, 0.14, 8.0, mud);
      m.cyl(0, 0.65, 0, 1.45, 3.2, concrete, { axis: 'z', seg: 12 });
      m.cyl(0, 0.65, 0, 1.05, 3.24, concreteDark, { axis: 'z', seg: 10 });
      break;
    }

    case 'berm': {
      // Long low grassy dirt berm / mound along X
      m.sph(0, 0.35, 0, 12.0, 1.45, 3.6, grass, { lo: true });
      m.sph(0, 0.45, 0, 11.4, 1.15, 2.8, grassLight, { lo: true });
      break;
    }

    case 'hill': {
      // Small grassy hill on y = 0
      m.sph(0, 0.4, 0, 7.5, 3.4, 7.5, grassDark, { lo: true });
      m.sph(0.6, 0.8, 0.4, 5.4, 2.8, 5.4, grass, { lo: true });
      m.sph(-0.4, 1.3, -0.3, 3.2, 2.1, 3.2, grassLight, { lo: true });
      break;
    }

    case 'treeline': {
      // Row of 6 mixed trees along X
      const xs = [-15, -9, -3, 3, 9, 15];
      for (let i = 0; i < xs.length; i++) {
        const tx = xs[i], tz = ((i % 3) - 1) * 1.1;
        m.cone(tx, 0, tz, 0.78, 2.6, wood, { top: 0.55, seg: 6 });
        if (i % 2 === 0) {
          m.sph(tx, 3.4, tz, 3.6, 3.2, 3.6, i % 4 === 0 ? grass : grassLight, { lo: true });
        } else {
          m.cone(tx, 2.1, tz, 3.6, 4.4, grassDark, { seg: 7 });
          m.cone(tx, 3.9, tz, 2.6, 3.4, grass, { seg: 7 });
        }
      }
      break;
    }

    case 'shrubcluster': {
      // Cluster of shrubs and tall grass on y = 0
      for (const [sx, sz, sr, sh, col] of [
        [-1.4, 0.5, 1.6, 1.1, grass],
        [1.3, -0.4, 1.8, 1.2, grassDark],
        [0.1, 1.3, 1.4, 0.95, grassLight],
      ]) {
        m.sph(sx, sh * 0.45, sz, sr, sh, sr, col, { lo: true });
      }
      for (let g = 0; g < 8; g++) {
        const a = (g / 8) * Math.PI * 2;
        m.box(Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75, 0.14, 1.25, 0.06, grassLight, {
          rx: Math.sin(a) * 0.25,
          rz: -Math.cos(a) * 0.25,
        });
      }
      break;
    }

    case 'craterdirt': {
      // Small explosion crater with darkened floor and raised dirt rim
      m.disc(0, 0, 2.8, 0.02, scorch, 14);
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const rx = Math.cos(a) * 3.1, rz = Math.sin(a) * 3.1;
        m.sph(rx, 0.18, rz, 1.85, 0.65, 1.55, k % 2 === 0 ? dirt : dirtDark, { lo: true, ry: -a });
      }
      break;
    }

    default: {
      m.disc(0, 0, 1.5, 0.02, dirt, 10);
      break;
    }
  }

  return m;
}