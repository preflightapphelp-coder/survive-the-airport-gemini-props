import { MB, hex, shade, mix } from '../engine/mesh.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// Oriented strut/cylinder between 3D points `p0` and `p1` using `m.cyl`
function linkRod(m, p0, p1, r0, r1, col, seg = 8, emi = 0) {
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

// Helper for a single chair seated on y = 0
function addChair(m, x, z, yaw, seatCol, frameCol) {
  const cY = Math.cos(yaw), sY = Math.sin(yaw);
  const toW = (lx, ly, lz) => [x + lx * cY + lz * sY, ly, z - lx * sY + lz * cY];
  const p = (lx, ly, lz) => {
    const w = toW(lx, ly, lz);
    return w;
  };
  // 4 legs from y = 0 to seat frame y = 0.88
  for (const sx of [-0.42, 0.42]) {
    for (const sz of [-0.40, 0.40]) {
      const a = p(sx, 0, sz), b = p(sx * 0.92, 0.88, sz * 0.92);
      linkRod(m, a, b, 0.045, 0.045, frameCol, 6);
    }
  }
  const sC = p(0, 0.88, 0);
  m.box(sC[0], sC[1], sC[2], 0.96, 0.14, 0.92, seatCol, { ry: yaw });
  const bC = p(0, 1.38, -0.44);
  m.box(bC[0], bC[1], bC[2], 0.94, 0.92, 0.14, seatCol, { ry: yaw, rx: -0.1 });
}

export function propMesh2(kind, m = new MB()) {
  const metal = '#8D959E';
  const dark = '#24272C';
  const steel = '#5C636C';
  const blue = '#2F68B8';
  const glass = '#98C7E8';
  const orange = '#E8731C';
  const yellow = '#E6B82E';
  const white = '#F3F4F6';
  const wood = '#7A5534';
  const tire = '#191A1D';

  switch (kind) {
    // ================= INSIDE THE TERMINAL =================

    case 'checkin': {
      // Airline check-in counter with monitor, bag scale belt, and logo panel
      m.box(0, 0, 0, 5.4, 1.85, 1.6, '#D8D2C6');
      m.box(0, 1.85, 0.05, 5.56, 0.18, 1.78, steel);
      m.box(0, 1.98, 0.72, 5.1, 0.08, 0.24, blue, { emi: 0.25 });
      // Bag scale conveyor section on right (+X)
      m.box(1.55, 1.98, 0.0, 2.0, 0.10, 1.25, dark);
      m.cyl(0.60, 2.03, 0.0, 0.14, 1.24, metal, { axis: 'z', seg: 8 });
      m.cyl(2.50, 2.03, 0.0, 0.14, 1.24, metal, { axis: 'z', seg: 8 });
      // Check-in monitor on stand on left (-X)
      m.cyl(-1.45, 1.98, -0.15, 0.22, 0.42, dark, { seg: 8 });
      m.box(-1.45, 2.38, -0.15, 1.15, 0.78, 0.14, dark);
      m.box(-1.45, 2.42, -0.07, 1.02, 0.64, 0.04, glass, { emi: 0.75 });
      // Overhead / back logo sign panel on support posts
      for (const sx of [-2.1, 2.1]) {
        m.cyl(sx, 1.98, -0.58, 0.14, 1.25, steel, { seg: 8 });
      }
      m.box(0, 3.15, -0.58, 4.8, 0.92, 0.18, blue);
      m.box(0, 3.22, -0.48, 3.8, 0.48, 0.05, white, { emi: 0.35 });
      break;
    }

    case 'kiosk': {
      // Self-service check-in kiosk with touchscreen
      m.cyl(0, 0, 0, 1.05, 0.14, dark, { seg: 12 });
      m.box(0, 0.12, -0.05, 0.46, 1.95, 0.36, steel);
      m.box(0, 2.02, 0.04, 1.16, 1.28, 0.56, '#D8D2C6', { rx: -0.22 });
      m.box(0, 2.06, 0.24, 0.96, 0.76, 0.06, glass, { rx: -0.22, emi: 0.85 });
      m.box(0, 1.60, 0.32, 0.84, 0.24, 0.24, dark, { rx: 0.15 });
      break;
    }

    case 'scanner': {
      // Security X-ray bag scanner with conveyor and bins
      m.box(0, 0, 0, 2.1, 1.85, 2.4, '#C8CDD2');
      m.box(0, 1.85, 0, 2.22, 0.52, 2.52, blue);
      // Tunnel opening frame
      m.box(-0.82, 0.95, 0, 0.22, 1.15, 2.44, dark);
      m.box(0.82, 0.95, 0, 0.22, 1.15, 2.44, dark);
      m.box(0, 1.98, 0, 1.86, 0.20, 2.44, dark);
      // Conveyor belt running through tunnel (+Z / -Z)
      m.box(0, 0.68, 0, 1.46, 0.24, 5.2, dark);
      for (const lz of [-2.45, 2.45]) {
        m.box(-0.78, 0, lz, 0.12, 0.68, 0.12, steel);
        m.box(0.78, 0, lz, 0.12, 0.68, 0.12, steel);
      }
      // Security bins on conveyor
      for (const bz of [-1.45, 1.35]) {
        m.box(0, 0.80, bz, 0.92, 0.22, 1.15, shade(steel, 1.25));
      }
      break;
    }

    case 'metaldetector': {
      // Walk-through security metal detector arch
      m.box(-0.78, 0, 0, 0.28, 4.35, 0.42, '#D8D2C6');
      m.box(0.78, 0, 0, 0.28, 4.35, 0.42, '#D8D2C6');
      m.box(0, 4.32, 0, 1.84, 0.34, 0.48, '#D8D2C6');
      m.box(0, 4.66, 0, 1.10, 0.26, 0.32, dark);
      m.box(0, 4.70, 0.14, 0.86, 0.16, 0.06, '#2DE36A', { emi: 1.1 });
      // Side sensor light strips
      for (const sx of [-0.63, 0.63]) {
        m.box(sx, 0.45, 0.21, 0.05, 3.55, 0.04, glass, { emi: 0.6 });
      }
      break;
    }

    case 'bench': {
      // Long airport bench
      for (const lx of [-2.1, 2.1]) {
        m.box(lx, 0, 0, 0.18, 0.82, 1.15, steel);
      }
      m.box(0, 0.72, 0, 4.5, 0.10, 0.12, steel);
      m.box(0, 0.82, 0.04, 5.2, 0.16, 1.12, wood);
      m.box(0, 0.90, -0.46, 5.2, 0.96, 0.16, wood, { rx: -0.08 });
      break;
    }

    case 'infodesk': {
      // Round information desk
      m.cyl(0, 0, 0, 4.6, 1.82, '#E4DED3', { seg: 16 });
      m.cyl(0, 1.80, 0, 4.86, 0.18, blue, { seg: 16 });
      m.cyl(0, 1.98, 0, 1.4, 0.12, dark, { seg: 12 });
      // Info sign totem in center of counter
      m.cyl(0, 2.08, 0, 0.24, 1.45, steel, { seg: 10 });
      m.cyl(0, 3.45, 0, 1.25, 0.75, blue, { seg: 14 });
      m.cyl(0, 3.55, 0, 1.28, 0.28, white, { seg: 14, emi: 0.45 });
      break;
    }

    case 'atm': {
      // ATM machine
      m.box(0, 0, 0, 1.28, 0.20, 1.12, dark);
      m.box(0, 0.20, -0.04, 1.24, 2.65, 1.04, '#D8D2C6');
      m.box(0, 2.84, -0.04, 1.32, 0.16, 1.10, blue);
      m.box(0, 1.95, 0.49, 0.68, 0.56, 0.06, glass, { emi: 0.85 });
      m.box(0, 1.45, 0.54, 0.78, 0.14, 0.22, steel, { rx: 0.2 });
      m.box(0, 1.15, 0.50, 0.42, 0.10, 0.06, dark);
      break;
    }

    case 'phonecharge': {
      // Phone charging station pillar
      m.cyl(0, 0, 0, 1.35, 0.16, dark, { seg: 12 });
      m.box(0, 0.16, 0, 0.84, 3.65, 0.84, '#D8D2C6');
      m.cyl(0, 3.81, 0, 0.96, 0.14, blue, { seg: 12 });
      for (const [rx, rz, ry] of [
        [0, 0.43, 0],
        [0, -0.43, Math.PI],
        [0.43, 0, Math.PI * 0.5],
        [-0.43, 0, -Math.PI * 0.5],
      ]) {
        const cY = Math.cos(ry), sY = Math.sin(ry);
        const px = rx * cY + rz * sY, pz = -rx * sY + rz * cY;
        m.box(px, 2.15, pz, 0.46, 0.75, 0.05, '#2DE36A', { ry, emi: 1.0 });
        m.box(px, 1.55, pz, 0.58, 0.10, 0.18, steel, { ry });
      }
      break;
    }

    case 'newsstand': {
      // Small newsstand / shop kiosk with magazine racks
      m.box(0, 0, 0, 4.4, 2.15, 2.8, '#6B4A33');
      m.box(0, 2.15, 0, 4.75, 0.24, 3.15, '#3A2A1E');
      // Overhanging canopy on front (+Z)
      m.box(0, 3.85, 0.25, 4.9, 0.22, 3.6, blue);
      for (const sx of [-2.1, 2.1]) {
        m.cyl(sx, 2.25, 1.65, 0.14, 1.65, steel, { seg: 8 });
      }
      // Front magazine display racks
      for (const rx of [-1.05, 1.05]) {
        m.box(rx, 0.85, 1.46, 1.65, 1.10, 0.16, wood, { rx: -0.22 });
        for (let k = 0; k < 3; k++) {
          m.box(rx - 0.48 + k * 0.48, 0.88, 1.52, 0.36, 0.46, 0.04, [orange, blue, yellow][k], { rx: -0.22, emi: 0.2 });
        }
      }
      break;
    }

    case 'cafetable': {
      // Cafe table with two chairs
      m.disc(0, 0, 0.85, 0.04, steel, 12);
      m.cyl(0, 0.04, 0, 0.24, 1.42, steel, { seg: 10 });
      m.cyl(0, 1.46, 0, 2.45, 0.14, '#EDE8DE', { seg: 14 });
      addChair(m, 0, 1.55, Math.PI, '#C9473B', dark);
      addChair(m, 0, -1.55, 0, '#C9473B', dark);
      break;
    }

    case 'luggagecart': {
      // Empty passenger luggage trolley
      for (const wx of [-0.55, 0.55]) {
        for (const wz of [-0.85, 0.85]) {
          m.cyl(wx, 0, wz, 0.24, 0.12, tire, { axis: 'x', seg: 8 });
          m.box(wx, 0.14, wz, 0.14, 0.16, 0.14, steel);
        }
      }
      m.box(0, 0.28, 0, 1.24, 0.14, 2.05, metal);
      // Angled front basket lip & rear push handle
      m.box(0, 0.42, 0.98, 1.24, 0.24, 0.10, steel, { rx: 0.2 });
      linkRod(m, [-0.52, 0.35, -0.95], [-0.52, 1.75, -1.18], 0.04, 0.04, steel, 8);
      linkRod(m, [0.52, 0.35, -0.95], [0.52, 1.75, -1.18], 0.04, 0.04, steel, 8);
      m.cyl(0, 1.75, -1.18, 0.08, 1.12, dark, { axis: 'x', seg: 8 });
      break;
    }

    case 'wetfloor': {
      // Yellow wet-floor sign (A-frame)
      linkRod(m, [-0.36, 0, -0.45], [-0.36, 1.48, 0], 0.04, 0.04, yellow, 6);
      linkRod(m, [0.36, 0, -0.45], [0.36, 1.48, 0], 0.04, 0.04, yellow, 6);
      linkRod(m, [-0.36, 0, 0.45], [-0.36, 1.48, 0], 0.04, 0.04, yellow, 6);
      linkRod(m, [0.36, 0, 0.45], [0.36, 1.48, 0], 0.04, 0.04, yellow, 6);
      m.box(0, 0.72, 0.22, 0.76, 0.88, 0.06, yellow, { rx: -0.30, emi: 0.25 });
      m.box(0, 0.72, -0.22, 0.76, 0.88, 0.06, yellow, { rx: 0.30, emi: 0.25 });
      m.box(0, 1.46, 0, 0.24, 0.10, 0.14, yellow);
      break;
    }

    case 'tvscreen': {
      // Wall-mounted TV on a pole
      m.cyl(0, 0, 0, 0.95, 0.12, dark, { seg: 12 });
      m.cyl(0, 0.12, 0, 0.22, 3.15, steel, { seg: 10 });
      m.box(0, 2.65, 0.14, 0.32, 0.32, 0.24, dark);
      m.box(0, 2.35, 0.28, 2.65, 1.52, 0.14, dark);
      m.box(0, 2.40, 0.36, 2.48, 1.34, 0.04, '#3D8CD9', { emi: 0.95 });
      break;
    }

    case 'fireext': {
      // Fire extinguisher on a wall stand
      m.box(0, 0, 0, 0.72, 0.08, 0.68, dark);
      m.box(0, 0.08, -0.24, 0.12, 1.45, 0.12, steel);
      m.cyl(0, 0.08, 0.04, 0.46, 1.18, '#C9473B', { seg: 12 });
      m.cone(0, 1.26, 0.04, 0.38, 0.20, '#C9473B', { seg: 12 });
      m.box(0, 1.46, 0.04, 0.12, 0.14, 0.24, dark);
      linkRod(m, [0, 1.42, 0.14], [0, 0.78, 0.30], 0.03, 0.025, dark, 6);
      break;
    }

    case 'barrier': {
      // Overturned security barrier / crowd barrier section
      m.box(0, 0.18, -0.35, 3.6, 0.14, 0.16, steel, { rx: 0.45 });
      m.box(0, 0.72, 0.18, 3.6, 0.16, 1.35, steel, { rx: 0.45 });
      for (const px of [-1.65, 0, 1.65]) {
        m.box(px, 0.22, -0.25, 0.12, 0.12, 1.25, steel, { rx: 0.45 });
        linkRod(m, [px, 0.22, 0.25], [px, 1.18, 0.55], 0.045, 0.045, yellow, 6);
      }
      m.box(0, 1.12, 0.52, 3.6, 0.12, 0.12, yellow, { rx: 0.45, emi: 0.2 });
      break;
    }

    // ================= OUTSIDE / RAMP =================

    case 'gpu': {
      // Aircraft ground power unit cart
      m.box(0, 0.24, 0, 1.75, 0.22, 3.2, dark);
      for (const sx of [-0.95, 0.95]) {
        for (const sz of [-1.05, 1.05]) {
          m.cyl(sx, 0, sz, 0.58, 0.32, tire, { axis: 'x', seg: 10 });
          m.cyl(sx, 0.29, sz, 0.28, 0.34, yellow, { axis: 'x', seg: 8 });
        }
      }
      m.box(0, 0.46, -0.1, 1.66, 1.35, 2.85, yellow);
      m.box(0, 1.81, -0.1, 1.72, 0.14, 2.92, dark);
      m.box(0, 0.95, 1.33, 1.25, 0.68, 0.08, steel);
      // Tow bar extending forward (+Z)
      linkRod(m, [-0.45, 0.34, 1.50], [0, 0.24, 2.65], 0.05, 0.05, steel, 8);
      linkRod(m, [0.45, 0.34, 1.50], [0, 0.24, 2.65], 0.05, 0.05, steel, 8);
      m.cyl(0, 0.22, 2.68, 0.22, 0.18, dark, { seg: 8 });
      break;
    }

    case 'airstairs': {
      // Mobile passenger air stairs truck-free stair unit on wheels
      for (const sx of [-1.25, 1.25]) {
        for (const sz of [-2.4, 2.4]) {
          m.cyl(sx, 0, sz, 0.68, 0.34, tire, { axis: 'x', seg: 10 });
        }
      }
      m.box(0, 0.34, 0, 2.45, 0.32, 5.6, steel);
      // Lower rear landing platform & upper boarding deck at +Z
      m.box(0, 0.66, -1.95, 2.35, 0.45, 1.65, '#B6C2CE');
      m.box(0, 4.10, 1.85, 2.45, 0.35, 1.85, '#B6C2CE');
      // Inclined stair flight & handrails
      const pBot = [0, 1.05, -1.25], pTop = [0, 4.20, 1.05];
      linkRod(m, [-1.05, 1.05, -1.25], [-1.05, 4.20, 1.05], 0.14, 0.14, steel, 6);
      linkRod(m, [1.05, 1.05, -1.25], [1.05, 4.20, 1.05], 0.14, 0.14, steel, 6);
      for (let s = 1; s <= 7; s++) {
        const t = s / 8;
        const sy = 1.05 + (4.20 - 1.05) * t;
        const sz = -1.25 + (1.05 - -1.25) * t;
        m.box(0, sy, sz, 2.05, 0.10, 0.34, '#D8D2C6');
      }
      linkRod(m, [-1.12, 2.25, -1.25], [-1.12, 5.40, 1.05], 0.05, 0.05, blue, 8);
      linkRod(m, [1.12, 2.25, -1.25], [1.12, 5.40, 1.05], 0.05, 0.05, blue, 8);
      break;
    }

    case 'chocks': {
      // Pair of wheel chocks
      for (const cx of [-0.75, 0.75]) {
        m.box(cx, 0, 0, 0.65, 0.12, 1.05, tire);
        m.wedge(cx, 0.12, -0.15, 0.58, 0.38, 0.52, yellow, { ry: Math.PI });
        m.wedge(cx, 0.12, 0.15, 0.58, 0.38, 0.52, yellow);
        linkRod(m, [cx, 0.46, 0], [cx, 0.78, 0.18], 0.03, 0.03, yellow, 6);
      }
      break;
    }

    case 'windsock': {
      // Windsock on a pole
      m.cyl(0, 0, 0, 0.72, 0.24, '#6E6A64', { seg: 10 });
      m.cyl(0, 0.24, 0, 0.22, 6.2, white, { seg: 10 });
      m.cyl(0, 6.44, 0, 0.14, 1.2, steel, { seg: 8 });
      // Swivel arm & tapered windsock extending along +Z
      m.cyl(0, 7.45, 0.45, 0.08, 0.95, steel, { axis: 'z', seg: 8 });
      m.cyl(0, 7.45, 0.95, 0.56, 0.12, dark, { axis: 'z', seg: 10 });
      m.cyl(0, 7.42, 1.55, 0.54, 1.15, orange, { axis: 'z', top: 0.78, seg: 10, emi: 0.2 });
      m.cyl(0, 7.38, 2.55, 0.42, 0.95, white, { axis: 'z', top: 0.72, seg: 10 });
      break;
    }

    case 'barrel': {
      // Oil drum
      m.cyl(0, 0, 0, 1.24, 1.85, '#3B5978', { seg: 14 });
      m.cyl(0, 0.42, 0, 1.29, 0.10, shade('#3B5978', 0.72), { seg: 14 });
      m.cyl(0, 1.38, 0, 1.29, 0.10, shade('#3B5978', 0.72), { seg: 14 });
      m.cyl(0, 1.85, 0, 1.26, 0.06, steel, { seg: 14 });
      break;
    }

    case 'pallet': {
      // Wooden pallet with boxes
      for (const pz of [-0.95, 0, 0.95]) {
        m.box(0, 0, pz, 2.4, 0.20, 0.24, wood);
      }
      for (const px of [-0.95, 0, 0.95]) {
        m.box(px, 0.20, 0, 0.24, 0.14, 2.2, shade(wood, 0.85));
      }
      m.box(0, 0.34, 0, 2.4, 0.12, 2.2, wood);
      // Stacked cargo boxes seated on pallet deck (y = 0.46)
      m.box(-0.48, 0.46, -0.25, 1.15, 1.05, 1.15, '#B59A6A', { ry: 0.06 });
      m.box(0.55, 0.46, 0.28, 1.05, 0.85, 1.05, '#9E8254', { ry: -0.12 });
      m.box(-0.25, 1.51, -0.15, 0.92, 0.75, 0.92, '#C4A878', { ry: 0.15 });
      break;
    }

    case 'jersey': {
      // Concrete jersey barrier
      m.box(0, 0, 0, 1.15, 0.35, 4.2, '#8C9096');
      m.box(0, 0.35, 0, 0.72, 0.95, 4.2, '#9A9EA4');
      m.box(0, 1.30, 0, 0.44, 0.32, 4.2, '#8C9096');
      m.box(0, 1.25, 1.45, 0.46, 0.14, 0.32, yellow, { emi: 0.25 });
      m.box(0, 1.25, -1.45, 0.46, 0.14, 0.32, yellow, { emi: 0.25 });
      break;
    }

    case 'lamppost': {
      // Tall apron light pole
      m.cyl(0, 0, 0, 0.95, 0.45, steel, { seg: 10 });
      m.cyl(0, 0.45, 0, 0.36, 9.5, '#8A9096', { top: 0.62, seg: 10 });
      // Twin fixture arms & glowing floodlight housings at top
      linkRod(m, [0, 9.6, 0], [0, 9.95, 1.25], 0.08, 0.07, steel, 8);
      linkRod(m, [0, 9.6, 0], [0, 9.95, -1.25], 0.08, 0.07, steel, 8);
      m.box(0, 9.75, 1.35, 1.15, 0.32, 0.65, dark, { rx: 0.2 });
      m.box(0, 9.66, 1.40, 1.02, 0.14, 0.52, '#FFF4C8', { rx: 0.2, emi: 1.4 });
      m.box(0, 9.75, -1.35, 1.15, 0.32, 0.65, dark, { rx: -0.2 });
      m.box(0, 9.66, -1.40, 1.02, 0.14, 0.52, '#FFF4C8', { rx: -0.2, emi: 1.4 });
      break;
    }

    case 'bollard': {
      // Yellow safety bollard
      m.cyl(0, 0, 0, 0.56, 0.14, dark, { seg: 10 });
      m.cyl(0, 0.14, 0, 0.42, 1.55, yellow, { seg: 10 });
      m.cyl(0, 1.12, 0, 0.44, 0.16, dark, { seg: 10 });
      m.sph(0, 1.69, 0, 0.42, 0.24, 0.42, shade(yellow, 1.15), { lo: true });
      break;
    }

    case 'debris': {
      // Small pile of wreckage/debris (zombie apocalypse vibe)
      m.box(-0.55, 0, -0.25, 1.25, 0.42, 0.85, '#6E7278', { ry: 0.35, rz: 0.18 });
      m.box(0.48, 0, 0.22, 1.05, 0.34, 0.72, '#55595F', { ry: -0.5, rx: -0.15 });
      m.box(0.05, 0.28, -0.05, 0.85, 0.28, 0.65, '#7A5534', { ry: 0.8, rz: -0.12 });
      linkRod(m, [-0.65, 0.12, 0.35], [0.55, 0.65, -0.25], 0.04, 0.035, steel, 6);
      linkRod(m, [-0.25, 0.10, -0.55], [0.42, 0.52, 0.45], 0.035, 0.03, '#8A9096', 6);
      m.cyl(0.68, 0, -0.45, 0.52, 0.24, tire, { axis: 'x', seg: 8 });
      break;
    }

    case 'abandonedcar': {
      // Wrecked car with broken windows (body slightly tilted on ground/wheels)
      for (const wx of [-1.25, 1.25]) {
        for (const wz of [-1.65, 1.65]) {
          m.cyl(wx, 0, wz, 0.72, 0.36, tire, { axis: 'x', seg: 10 });
        }
      }
      // Lower chassis/body
      m.box(0, 0.42, 0, 2.35, 0.68, 4.75, '#4A5564', { rz: 0.04, rx: -0.02 });
      // Hood (+Z) & trunk (-Z)
      m.box(0, 1.08, 1.35, 2.15, 0.38, 1.65, '#4A5564', { rz: 0.04, rx: 0.08 });
      m.box(0, 1.08, -1.55, 2.10, 0.36, 1.35, '#4A5564', { rz: 0.04, rx: -0.06 });
      // Cabin roof
      m.box(0, 1.44, -0.05, 1.92, 0.44, 1.85, shade('#4A5564', 0.9), { rz: 0.04 });
      // Side window openings (dark/shattered)
      m.box(0, 1.24, -0.05, 1.98, 0.32, 1.62, '#1A1E24', { rz: 0.04 });
      // Front & rear bumpers
      m.box(0, 0.46, 2.42, 2.38, 0.34, 0.26, dark);
      m.box(0, 0.46, -2.42, 2.38, 0.34, 0.26, dark);
      break;
    }

    default: {
      m.box(0, 0, 0, 1, 1, 1, metal);
      break;
    }
  }

  return m;
}