import { MB, hex, shade, mix } from '../engine/mesh.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Oriented strut/branch cylinder between 3D points `p0` and `p1` using `m.cyl`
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

export function propMesh2Veg(kind, m = new MB()) {
  const bark = '#6E4E32';
  const deadBark = '#5E5952';
  const birchBark = '#EAE6DF';
  const birchDark = '#2A2C30';
  const grassCol = '#558B34';
  const leafA = '#4E8A34';
  const leafB = '#5E9C3E';
  const leafC = '#3F752B';
  const stoneA = '#7C8086';
  const stoneB = '#62666C';
  const asphalt = '#34383E';
  const crack = '#1B1D21';

  switch (kind) {
    case 'bush': {
      // Round low-poly shrub grounded on y = 0
      m.sph(0, 0.52, 0, 1.55, 1.08, 1.55, leafA, { lo: true });
      m.sph(0.32, 0.72, 0.20, 1.05, 0.85, 1.05, leafB, { lo: true });
      m.sph(-0.30, 0.65, -0.22, 0.95, 0.78, 0.95, leafC, { lo: true });
      break;
    }

    case 'hedge': {
      // Long trimmed hedge section along X (about 6 units wide)
      m.box(0, 0.0, 0, 5.9, 1.55, 1.25, leafA);
      m.box(0, 1.48, 0, 5.96, 0.22, 1.32, leafB);
      for (const sx of [-2.2, 0, 2.2]) {
        m.sph(sx, 1.58, 0, 1.45, 0.55, 1.34, mix(leafA, leafB, 0.5), { lo: true });
      }
      break;
    }

    case 'tallgrass': {
      // Clump of tall wild grass blades fanning out from y = 0
      const blades = [
        [0, 0, 0, 0.14, 1.45, 0.06, 0.0, 0.0],
        [-0.24, 0, 0.12, 0.12, 1.25, 0.05, -0.22, 0.24],
        [0.25, 0, 0.10, 0.12, 1.32, 0.05, 0.24, 0.20],
        [-0.18, 0, -0.22, 0.12, 1.18, 0.05, -0.20, -0.22],
        [0.22, 0, -0.20, 0.12, 1.28, 0.05, 0.22, -0.20],
        [-0.38, 0, 0.0, 0.10, 0.95, 0.04, -0.35, 0.0],
        [0.38, 0, 0.02, 0.10, 1.02, 0.04, 0.35, 0.04],
      ];
      for (let i = 0; i < blades.length; i++) {
        const [x, y, z, w, h, d, rx, rz] = blades[i];
        const col = i % 2 === 0 ? grassCol : shade(grassCol, 1.15);
        m.box(x, y, z, w, h, d, col, { rx, rz });
      }
      break;
    }

    case 'flowers': {
      // Small flower patch with leafy base tuft and colorful blooms
      m.sph(0, 0.14, 0, 1.25, 0.28, 1.25, leafC, { lo: true });
      const blooms = [
        [-0.32, 0.22, 0.22, '#E84A4A'],
        [0.28, 0.22, 0.28, '#F2C230'],
        [0.04, 0.24, -0.28, '#E87AD8'],
        [0.38, 0.22, -0.14, '#FFFFFF'],
        [-0.26, 0.22, -0.26, '#F2C230'],
      ];
      for (const [fx, fy, fz, fc] of blooms) {
        m.cyl(fx, fy, fz, 0.04, 0.34, grassCol, { seg: 5 });
        m.sph(fx, fy + 0.36, fz, 0.24, 0.16, 0.24, fc, { tiny: true, emi: 0.25 });
      }
      break;
    }

    case 'deciduous2': {
      // Second, broader deciduous tree with angled limbs and distinct crown silhouette
      m.cone(0, 0.0, 0, 0.92, 2.55, bark, { top: 0.62, seg: 6 });
      linkRod(m, [0, 1.85, 0], [0.75, 2.85, 0.35], 0.22, 0.12, bark, 6);
      linkRod(m, [0, 1.95, 0], [-0.72, 2.80, -0.30], 0.22, 0.12, bark, 6);
      m.sph(0, 3.45, 0, 4.45, 2.95, 4.25, leafC, { lo: true });
      m.sph(0.95, 3.85, 0.35, 2.75, 2.25, 2.75, leafA, { lo: true });
      m.sph(-0.85, 3.75, -0.35, 2.65, 2.15, 2.65, leafB, { lo: true });
      break;
    }

    case 'birch': {
      // Thin birch tree with white bark, dark horizontal marks, and airy canopy
      m.cyl(0, 0.0, 0, 0.42, 4.6, birchBark, { top: 0.65, seg: 7 });
      for (const [my, mz, mw] of [
        [0.85, 0.20, 0.18],
        [1.55, -0.19, 0.16],
        [2.35, 0.17, 0.15],
        [3.15, -0.15, 0.14],
      ]) {
        m.box(0, my, mz, mw, 0.07, 0.05, birchDark);
      }
      linkRod(m, [0, 3.1, 0], [0.45, 4.1, 0.2], 0.10, 0.05, birchBark, 6);
      linkRod(m, [0, 3.4, 0], [-0.42, 4.3, -0.2], 0.09, 0.05, birchBark, 6);
      m.sph(0, 4.85, 0, 2.55, 2.65, 2.55, leafB, { lo: true });
      m.sph(0.45, 5.25, 0.25, 1.75, 1.85, 1.75, shade(leafB, 1.12), { lo: true });
      break;
    }

    case 'deadtree': {
      // Bare dead tree with gnarled trunk and leafless branches (no foliage)
      m.cone(0, 0.0, 0, 0.82, 2.8, deadBark, { top: 0.55, seg: 6 });
      linkRod(m, [0, 2.5, 0], [0.15, 4.3, -0.1], 0.24, 0.12, deadBark, 6);
      linkRod(m, [0, 2.1, 0], [0.95, 3.35, 0.35], 0.16, 0.06, deadBark, 6);
      linkRod(m, [0, 2.3, 0], [-0.88, 3.55, -0.25], 0.15, 0.06, deadBark, 6);
      linkRod(m, [0.08, 3.4, -0.05], [-0.55, 4.55, 0.45], 0.12, 0.04, deadBark, 5);
      linkRod(m, [0.12, 3.7, -0.08], [0.68, 4.75, -0.35], 0.11, 0.04, deadBark, 5);
      break;
    }

    case 'rock': {
      // Boulder group grounded on y = 0
      m.sph(0, 0.48, 0, 1.75, 1.05, 1.55, stoneA, { lo: true });
      m.sph(0.78, 0.34, 0.32, 1.15, 0.72, 1.05, stoneB, { lo: true });
      m.sph(-0.68, 0.30, -0.28, 1.05, 0.65, 0.95, mix(stoneA, stoneB, 0.5), { lo: true });
      break;
    }

    case 'stump': {
      // Tree stump with flared base, bark cylinder, and cut wood top ring
      m.cone(0, 0.0, 0, 1.15, 0.95, bark, { top: 0.85, seg: 8 });
      m.cyl(0, 0.90, 0, 0.92, 0.08, shade(bark, 1.25), { seg: 8 });
      break;
    }

    case 'weeds': {
      // Overgrown weeds pushing through a cracked pavement slab on y = 0
      m.box(0, 0.0, 0, 2.2, 0.08, 2.2, asphalt);
      m.box(-0.18, 0.07, 0.05, 0.12, 0.03, 1.55, crack, { ry: 0.25 });
      m.box(0.22, 0.07, -0.10, 0.10, 0.03, 1.25, crack, { ry: -0.4 });
      const stalks = [
        [-0.14, 0.08, 0.05, 0.08, 0.95, -0.12, 0.10],
        [0.08, 0.08, 0.18, 0.08, 1.10, 0.14, 0.12],
        [0.18, 0.08, -0.12, 0.07, 0.88, 0.16, -0.14],
        [-0.04, 0.08, -0.20, 0.07, 1.02, -0.10, -0.16],
      ];
      for (const [sx, sy, sz, sr, sh, rx, rz] of stalks) {
        m.cyl(sx, sy, sz, sr, sh, grassCol, { rx, rz, top: 0.4, seg: 5 });
      }
      m.sph(0.02, 0.45, 0.02, 0.95, 0.65, 0.95, leafC, { lo: true });
      break;
    }

    default: {
      m.sph(0, 0.5, 0, 1.0, 1.0, 1.0, leafA, { lo: true });
      break;
    }
  }

  return m;
}