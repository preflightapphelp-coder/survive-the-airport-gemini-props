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

export function propMesh2Zombie(kind, m = new MB()) {
  const bloodDark = '#5A0A0A';
  const bloodMid = '#730D0D';
  const bloodBright = '#8A1010';
  const dark = '#24272C';
  const steel = '#5C636C';
  const metal = '#8D959E';
  const wood = '#7A5534';
  const plywood = '#A88454';
  const concrete = '#7E838A';
  const concreteDark = '#5D6168';
  const yellow = '#E6B82E';
  const glass = '#98C7E8';
  const tire = '#191A1D';
  const canvas = '#D8D2C6';
  const sand = '#B8A074';

  switch (kind) {
    case 'bloodysuitcase': {
      // Open hard-shell suitcase spilling clothes, stained with dark blood
      const caseCol = '#3B5978';
      // Bottom shell resting on y = 0
      m.box(0, 0, 0.08, 1.45, 0.26, 1.05, caseCol);
      m.box(0, 0.24, 0.08, 1.32, 0.06, 0.92, dark);
      // Hinged open lid tilted back (-Z)
      m.box(0, 0.24, -0.44, 1.45, 0.95, 0.22, caseCol, { rx: -0.42 });
      // Telescopic handle extended from back
      linkRod(m, [-0.24, 0.20, -0.46], [-0.24, 0.95, -0.78], 0.03, 0.03, steel, 6);
      linkRod(m, [0.24, 0.20, -0.46], [0.24, 0.95, -0.78], 0.03, 0.03, steel, 6);
      m.box(0, 0.96, -0.79, 0.56, 0.08, 0.09, dark);
      // Spilling clothes inside & hanging over front rim (+Z)
      m.sph(-0.22, 0.34, 0.12, 0.78, 0.30, 0.68, '#C8CDD2', { lo: true });
      m.sph(0.28, 0.32, 0.06, 0.72, 0.28, 0.64, '#8A98A8', { lo: true });
      m.box(0.12, 0.14, 0.62, 0.62, 0.10, 0.52, '#D8D2C6', { ry: 0.25, rx: 0.18 });
      m.box(-0.34, 0.06, 0.72, 0.48, 0.08, 0.44, '#5E748C', { ry: -0.35 });
      // Blood stains on clothes, lid, and floor
      m.disc(0.18, 0.78, 0.36, 0.01, bloodDark, 10);
      m.sph(0.14, 0.20, 0.58, 0.38, 0.05, 0.32, bloodMid, { tiny: true });
      m.sph(-0.18, 0.44, 0.10, 0.42, 0.08, 0.34, bloodBright, { tiny: true });
      break;
    }

    case 'bloodsplat': {
      // Very thin (~0.01) flat blood splatter decal on y = 0
      m.disc(0.0, 0.0, 0.72, 0.01, bloodDark, 12);
      m.disc(0.38, 0.22, 0.44, 0.012, bloodMid, 10);
      m.disc(-0.42, -0.18, 0.38, 0.012, bloodBright, 10);
      m.disc(0.15, -0.52, 0.26, 0.011, bloodDark, 8);
      m.disc(-0.25, 0.55, 0.22, 0.011, bloodMid, 8);
      // Small satellite droplets
      for (const [dx, dz, r] of [
        [0.85, 0.42, 0.11],
        [-0.78, 0.38, 0.10],
        [0.52, -0.78, 0.09],
        [-0.65, -0.62, 0.12],
      ]) {
        m.disc(dx, dz, r, 0.01, bloodBright, 7);
      }
      break;
    }

    case 'bloodtrail': {
      // Smeared drag trail decal along Z on the floor (y ~ 0.01)
      m.strip(-0.22, -1.8, -0.18, 1.8, 0.46, 0.01, bloodDark);
      m.strip(0.20, -1.7, 0.24, 1.75, 0.42, 0.011, bloodMid);
      m.strip(0.0, -1.4, 0.04, 1.5, 0.28, 0.012, bloodBright);
      m.disc(-0.20, -1.75, 0.42, 0.01, bloodDark, 10);
      m.disc(0.18, 1.75, 0.34, 0.011, bloodMid, 10);
      break;
    }

    case 'brokenwall': {
      // Wall section blown open with jagged breach and rubble at base
      const wallCol = '#D2CCC0';
      // Left and right standing wall piers
      m.box(-2.45, 0, 0, 1.7, 4.4, 0.55, wallCol);
      m.box(2.45, 0, 0, 1.7, 4.4, 0.55, wallCol);
      // Lower jagged sill & upper lintel fragments
      m.box(0, 0, 0, 3.2, 0.75, 0.55, wallCol);
      m.box(-0.95, 0.75, 0, 1.1, 0.48, 0.52, shade(wallCol, 0.9), { rz: -0.18 });
      m.box(1.05, 0.75, 0, 0.95, 0.42, 0.52, shade(wallCol, 0.9), { rz: 0.22 });
      m.box(0, 3.75, 0, 3.2, 0.65, 0.55, wallCol);
      // Exposed rebar rods jutting into opening
      linkRod(m, [-1.65, 1.65, 0], [-1.15, 1.72, 0.05], 0.03, 0.025, steel, 5);
      linkRod(m, [1.65, 2.25, 0], [1.10, 2.15, -0.05], 0.03, 0.025, steel, 5);
      // Fallen rubble chunks at base
      m.box(-0.65, 0, 0.65, 0.95, 0.36, 0.72, concrete, { ry: 0.4, rz: 0.12 });
      m.box(0.55, 0, -0.58, 0.88, 0.32, 0.68, concreteDark, { ry: -0.35 });
      m.sph(0.15, 0.22, 0.45, 0.85, 0.48, 0.75, concrete, { lo: true });
      break;
    }

    case 'rubble': {
      // Pile of broken concrete chunks and rebar
      m.sph(0, 0.36, 0, 1.65, 0.76, 1.45, concrete, { lo: true });
      m.box(-0.55, 0, 0.35, 1.15, 0.42, 0.85, concreteDark, { ry: 0.32, rz: 0.14 });
      m.box(0.58, 0, -0.28, 1.05, 0.38, 0.82, concrete, { ry: -0.45, rx: -0.12 });
      m.box(0.08, 0.34, 0.12, 0.92, 0.32, 0.74, shade(concrete, 1.12), { ry: 0.7, rz: -0.18 });
      m.sph(-0.72, 0.20, -0.42, 0.75, 0.42, 0.68, concreteDark, { lo: true });
      linkRod(m, [-0.35, 0.28, 0.20], [0.45, 0.85, -0.15], 0.03, 0.025, steel, 5);
      break;
    }

    case 'barricade': {
      // Makeshift barricade of flipped table, gate chairs, and nailed planks
      // Flipped cafe/terminal table on its side as core shield
      m.box(0, 0.0, 0.15, 3.2, 2.15, 0.18, '#D8D2C6', { rx: -0.18 });
      linkRod(m, [-1.1, 0.75, 0.05], [-1.1, 0.95, -1.25], 0.09, 0.09, steel, 6);
      linkRod(m, [1.1, 0.75, 0.05], [1.1, 0.95, -1.25], 0.09, 0.09, steel, 6);
      // Wedged chairs on sides
      m.box(-1.75, 0.0, -0.15, 1.15, 1.15, 0.95, '#2F4F7A', { ry: 0.45, rz: 0.35 });
      m.box(1.75, 0.0, -0.10, 1.15, 1.15, 0.95, '#C9473B', { ry: -0.40, rz: -0.32 });
      // Diagonal & horizontal wooden planks lashed/nailed across
      m.box(0, 1.45, 0.28, 4.4, 0.22, 0.10, wood, { rz: 0.08 });
      m.box(0, 0.72, 0.32, 4.2, 0.22, 0.10, shade(wood, 0.85), { rz: -0.10 });
      m.box(-0.35, 1.10, 0.36, 3.6, 0.20, 0.10, plywood, { rz: 0.36 });
      break;
    }

    case 'boardedwindow': {
      // Window frame with shattered glass remnants and wooden boards nailed across
      const frameCol = '#3A3F46';
      m.box(0, 0, 0, 3.4, 0.22, 0.36, frameCol);
      m.box(-1.58, 0.22, 0, 0.24, 2.75, 0.36, frameCol);
      m.box(1.58, 0.22, 0, 0.24, 2.75, 0.36, frameCol);
      m.box(0, 2.95, 0, 3.4, 0.22, 0.36, frameCol);
      // Corner shards of remaining glass
      m.box(-1.18, 0.22, 0, 0.55, 0.65, 0.04, glass, { emi: 0.25 });
      m.box(1.15, 2.25, 0, 0.62, 0.68, 0.04, glass, { emi: 0.25 });
      // Nailed wooden planks across front (+Z) and back (-Z)
      m.box(0, 0.68, 0.19, 3.55, 0.26, 0.09, wood, { rz: 0.05 });
      m.box(0, 1.48, 0.21, 3.62, 0.26, 0.09, plywood, { rz: -0.07 });
      m.box(0, 2.28, 0.19, 3.55, 0.26, 0.09, wood, { rz: 0.04 });
      m.box(0.10, 1.52, -0.19, 3.45, 0.26, 0.09, shade(wood, 0.85), { rz: 0.26 });
      break;
    }

    case 'overturnedcart': {
      // Passenger luggage trolley tipped onto its side on y = 0
      m.box(0, 0.0, 0, 0.16, 1.22, 2.05, metal, { rz: -0.06 });
      // Four wheels sticking out to the side (+X)
      for (const wy of [0.16, 1.06]) {
        for (const wz of [-0.85, 0.85]) {
          m.box(0.08, wy, wz, 0.18, 0.14, 0.14, steel);
          m.cyl(0.24, wy, wz, 0.24, 0.12, tire, { seg: 8 });
        }
      }
      // Push handle frame resting along ground at -Z
      linkRod(m, [-0.05, 0.16, -0.95], [-1.35, 0.18, -1.15], 0.04, 0.04, steel, 6);
      linkRod(m, [-0.05, 1.06, -0.95], [-1.35, 1.08, -1.15], 0.04, 0.04, steel, 6);
      m.cyl(-1.35, 0.15, -1.15, 0.08, 0.96, dark, { seg: 8 });
      break;
    }

    case 'scatteredbags': {
      // Dropped backpacks and travel bags scattered on the floor
      // Slumped backpack 1
      m.sph(-0.55, 0.34, 0.15, 0.72, 0.66, 0.56, '#3B5978', { lo: true, ry: 0.4 });
      m.box(-0.55, 0.26, 0.40, 0.52, 0.38, 0.18, shade('#3B5978', 0.82), { ry: 0.4 });
      // Fallen duffel / messenger bag
      m.cyl(0.45, 0.26, -0.22, 0.52, 1.15, '#5E6B4A', { axis: 'x', ry: -0.35, seg: 8 });
      m.box(0.32, 0.02, 0.25, 0.78, 0.05, 0.12, dark, { ry: 0.5 });
      // Small red backpack tipped forward
      m.sph(0.12, 0.28, 0.58, 0.62, 0.54, 0.52, '#A83832', { lo: true, rx: 0.35 });
      break;
    }

    case 'bodybag': {
      // Heavy zipped black body bag resting flat along Z on y = 0
      m.box(0, 0.0, 0, 1.12, 0.18, 3.35, '#1D1F24');
      // Head, torso/chest, and feet volume mounds
      m.sph(0, 0.24, 1.25, 0.62, 0.42, 0.66, '#23262C', { lo: true });
      m.sph(0, 0.28, 0.25, 1.04, 0.52, 1.45, '#1E2026', { lo: true });
      m.sph(0, 0.20, -1.05, 0.82, 0.36, 1.15, '#23262C', { lo: true });
      // Center zipper seam & yellow bio-tag
      m.box(0, 0.51, 0.15, 0.04, 0.03, 2.75, steel);
      m.box(0.34, 0.36, 0.55, 0.22, 0.04, 0.14, yellow, { rz: -0.35 });
      break;
    }

    case 'quarantinetape': {
      // Caution / quarantine posts with yellow-and-black tape strung between
      const xs = [-3.0, 0.0, 3.0];
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i];
        m.cyl(x, 0, 0, 0.72, 0.12, dark, { seg: 10 });
        m.cyl(x, 0.12, 0, 0.14, 1.85, yellow, { seg: 8 });
        m.cyl(x, 1.96, 0, 0.18, 0.12, dark, { seg: 8 });
        if (i < xs.length - 1) {
          const xMid = (x + xs[i + 1]) * 0.5;
          m.box(xMid, 1.72, 0, 2.86, 0.12, 0.03, yellow, { emi: 0.25 });
          m.box(xMid, 1.12, 0, 2.86, 0.12, 0.03, yellow, { emi: 0.25 });
          for (let s = -1.1; s <= 1.1; s += 0.55) {
            m.box(xMid + s, 1.72, 0.018, 0.14, 0.12, 0.01, dark, { rz: 0.4 });
            m.box(xMid + s, 1.12, 0.018, 0.14, 0.12, 0.01, dark, { rz: 0.4 });
          }
        }
      }
      break;
    }

    case 'medtent': {
      // Small emergency medical canopy tent with red cross and folding cot inside
      const poleCol = steel;
      for (const px of [-2.4, 2.4]) {
        for (const pz of [-2.0, 2.0]) {
          m.cyl(px, 0, pz, 0.14, 3.4, poleCol, { seg: 7 });
        }
      }
      // Canopy roof & valances
      m.box(0, 3.35, 0, 5.1, 0.22, 4.3, canvas);
      m.wedge(0, 3.57, 0, 5.1, 0.85, 4.3, shade(canvas, 1.05));
      // Medical red cross emblem on front (+Z) valence
      m.box(0, 3.22, 2.16, 0.65, 0.20, 0.05, '#C9473B', { emi: 0.35 });
      m.box(0, 3.00, 2.16, 0.20, 0.65, 0.05, '#C9473B', { emi: 0.35 });
      // Folding medical cot inside
      for (const cx of [-0.55, 0.55]) {
        for (const cz of [-1.15, 1.15]) {
          m.box(cx, 0, cz, 0.10, 0.68, 0.10, steel);
        }
      }
      m.box(0, 0.68, 0, 1.35, 0.12, 2.75, '#4A6B8A');
      m.box(0, 0.80, -0.95, 0.85, 0.14, 0.48, '#F3F4F6');
      break;
    }

    case 'brokenglass': {
      // Shattered glass pieces scattered thinly on y = 0
      const shards = [
        [-0.35, 0.22, 0.42, 0.32, 0.3],
        [0.28, -0.18, 0.48, 0.28, -0.6],
        [0.05, 0.45, 0.34, 0.36, 1.1],
        [-0.52, -0.35, 0.30, 0.24, 0.8],
        [0.55, 0.32, 0.28, 0.22, -0.2],
        [-0.12, -0.55, 0.36, 0.25, 0.5],
        [0.42, -0.52, 0.22, 0.20, 1.4],
      ];
      for (let i = 0; i < shards.length; i++) {
        const [sx, sz, sw, sd, ry] = shards[i];
        const col = i % 2 === 0 ? glass : mix(glass, '#FFFFFF', 0.45);
        m.box(sx, 0.0, sz, sw, 0.025, sd, col, { ry, emi: 0.45 });
      }
      break;
    }

    case 'firebarrel': {
      // Rusted trash drum with burning wood/embers and glowing flames
      const rust = '#5C3A28';
      m.cyl(0, 0, 0, 1.24, 1.85, rust, { seg: 12 });
      m.cyl(0, 0.45, 0, 1.28, 0.09, shade(rust, 0.72), { seg: 12 });
      m.cyl(0, 1.38, 0, 1.28, 0.09, shade(rust, 0.72), { seg: 12 });
      // Glowing ember bed inside rim
      m.cyl(0, 1.72, 0, 1.12, 0.14, '#FF5A1F', { seg: 10, emi: 1.5 });
      // Stylized low-poly flame tongues
      m.cone(0, 1.82, 0, 0.72, 0.95, '#FF7A1A', { seg: 7, emi: 1.8 });
      m.cone(0.18, 1.82, 0.14, 0.46, 0.75, '#FFD23F', { seg: 6, emi: 2.0 });
      m.cone(-0.18, 1.82, -0.12, 0.44, 0.68, '#FF4518', { seg: 6, emi: 1.7 });
      break;
    }

    case 'sandbags': {
      // Staggered defensive sandbag wall along X
      const rows = [
        { y: 0.0, xs: [-1.8, -0.9, 0.0, 0.9, 1.8], zOff: 0.0 },
        { y: 0.28, xs: [-1.35, -0.45, 0.45, 1.35], zOff: 0.03 },
        { y: 0.56, xs: [-1.8, -0.9, 0.0, 0.9, 1.8], zOff: -0.02 },
        { y: 0.84, xs: [-0.9, 0.0, 0.9], zOff: 0.02 },
      ];
      for (let r = 0; r < rows.length; r++) {
        const row = rows[r];
        for (let i = 0; i < row.xs.length; i++) {
          const col = (r + i) % 2 === 0 ? sand : shade(sand, 0.88);
          m.sph(row.xs[i], row.y + 0.16, row.zOff, 0.96, 0.34, 0.58, col, { lo: true });
        }
      }
      break;
    }

    case 'warningsign': {
      // Spray-painted "DON'T GO IN" style plywood barricade sign with red X & skull/stripes
      // Wooden A-frame / post support grounded at y = 0
      m.box(-0.75, 0, -0.12, 0.14, 2.45, 0.14, wood);
      m.box(0.75, 0, -0.12, 0.14, 2.45, 0.14, wood);
      linkRod(m, [-0.75, 1.65, -0.12], [-0.75, 0.0, -0.85], 0.06, 0.06, wood, 6);
      linkRod(m, [0.75, 1.65, -0.12], [0.75, 0.0, -0.85], 0.06, 0.06, wood, 6);
      // Plywood sign board
      m.box(0, 0.95, 0.0, 2.25, 1.45, 0.10, plywood, { rx: -0.06 });
      // Spray-painted red warning X and horizontal "text" bars on front (+Z)
      m.box(0, 1.72, 0.06, 1.85, 0.18, 0.03, bloodBright, { rx: -0.06, rz: 0.42, emi: 0.25 });
      m.box(0, 1.72, 0.06, 1.85, 0.18, 0.03, bloodBright, { rx: -0.06, rz: -0.42, emi: 0.25 });
      // Dark spray-painted lettering blocks ("DON'T / GO IN")
      m.box(0, 2.06, 0.065, 1.45, 0.16, 0.03, dark, { rx: -0.06, rz: 0.03 });
      m.box(0, 1.32, 0.065, 1.25, 0.16, 0.03, dark, { rx: -0.06, rz: -0.04 });
      break;
    }

    default: {
      m.box(0, 0, 0, 1, 1, 1, concrete);
      break;
    }
  }

  return m;
}