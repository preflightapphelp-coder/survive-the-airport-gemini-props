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

export function propMesh4A(kind, m = new MB()) {
  const wallLight = '#d8d2c6';
  const wallWarm = '#e4ded3';
  const wallGrey = '#b8bec6';
  const wallDark = '#78808a';
  const roofDark = '#3a3f46';
  const steel = '#5c636c';
  const metal = '#8d959e';
  const dark = '#24272c';
  const concrete = '#9a9ea4';
  const concreteDark = '#62666c';
  const blue = '#2f68b8';
  const redFire = '#c9473b';
  const yellow = '#e6b82e';
  const orange = '#e8731c';
  const white = '#f3f4f6';
  const glass = '#98c7e8';
  const warmGlow = '#fff4c8';
  const greenShop = '#2e8b57';
  const tire = '#18191c';

  switch (kind) {
    // ================= BUILDINGS =================

    case 'hangar': {
      // Large curved-roof aircraft hangar (~80 x 60 units footprint) with sliding doors on +Z
      const w = 80, d = 60, wallH = 18, archH = 12;
      m.box(-w * 0.5 + 1.5, 0, 0, 3.0, wallH, d, wallGrey);
      m.box(w * 0.5 - 1.5, 0, 0, 3.0, wallH, d, wallGrey);
      m.box(0, 0, -d * 0.5 + 1.0, w, wallH, 2.0, wallGrey);
      m.arch(0, wallH, 0, w, archH, d, metal);
      // Front header beam & sliding hangar door panels at +Z
      m.box(0, wallH - 1.5, d * 0.5 - 0.6, w - 6, 1.5, 1.2, blue);
      const doorPanels = [-24, -12, 12, 24];
      for (let i = 0; i < doorPanels.length; i++) {
        const dx = doorPanels[i];
        const dz = d * 0.5 - (i % 2 === 0 ? 0.55 : 1.05);
        m.box(dx, 0, dz, 11.8, wallH - 1.5, 0.45, shade(wallLight, i % 2 === 0 ? 1.0 : 0.92));
        m.box(dx, 8.5, dz + 0.25, 8.8, 2.2, 0.08, glass, { emi: 0.35 });
      }
      // Side personnel doors & upper clerestory windows
      for (const sx of [-w * 0.5 - 0.05, w * 0.5 + 0.05]) {
        m.box(sx, 0, 18, 0.2, 4.4, 2.2, dark);
        for (const wz of [-16, 0, 16]) {
          m.box(sx, 12.5, wz, 0.2, 2.4, 9.5, glass, { emi: 0.35 });
        }
      }
      break;
    }

    case 'cargowarehouse': {
      // Cargo warehouse with raised loading dock and 4 dock doors facing +Z
      const w = 52, d = 32, h = 14, dockH = 2.4;
      m.box(0, 0, -2.5, w, h, d - 5, wallLight);
      m.box(0, h, -2.5, w + 1.2, 0.6, d - 3.8, roofDark);
      // Raised concrete dock apron & bumper strip at +Z
      m.box(0, 0, d * 0.5 - 2.5, w, dockH, 5.0, concrete);
      for (let i = 0; i < 4; i++) {
        const bx = -18 + i * 12;
        m.box(bx, dockH, d * 0.5 - 4.95, 6.2, 7.2, 0.25, steel);
        m.box(bx - 3.4, dockH - 0.5, d * 0.5 + 0.05, 0.45, 0.85, 0.35, dark);
        m.box(bx + 3.4, dockH - 0.5, d * 0.5 + 0.05, 0.45, 0.85, 0.35, dark);
        m.box(bx, dockH + 8.4, d * 0.5 - 3.4, 7.6, 0.25, 3.2, blue);
      }
      // Side entry door & office windows
      m.box(w * 0.5 + 0.05, 0, 6.5, 0.2, 4.4, 2.2, dark);
      m.box(w * 0.5 + 0.05, 6.5, 2.0, 0.2, 2.4, 8.5, glass, { emi: 0.4 });
      break;
    }

    case 'maintshop': {
      // Maintenance shop building with twin roll-up bay doors and side office door/windows
      const w = 34, d = 24, h = 13;
      m.box(0, 0, 0, w, h, d, wallWarm);
      m.wedge(0, h, 0, w + 1.0, 3.2, d + 1.0, roofDark);
      for (const bx of [-8.5, 4.5]) {
        m.box(bx, 0, d * 0.5 + 0.05, 8.5, 9.2, 0.25, metal);
        for (let r = 1; r <= 4; r++) {
          m.box(bx, r * 1.8, d * 0.5 + 0.18, 8.2, 0.14, 0.08, steel);
        }
      }
      // Personnel entry door & office window on right (+X)
      m.box(13.2, 0, d * 0.5 + 0.05, 2.2, 4.4, 0.22, blue);
      m.box(13.2, 5.8, d * 0.5 + 0.05, 4.2, 2.4, 0.16, glass, { emi: 0.45 });
      break;
    }

    case 'firestation': {
      // Airport fire station with 3 red-framed bay doors, red trim band, and watch room windows
      const w = 44, d = 24, h = 14;
      m.box(0, 0, 0, w, h, d, wallLight);
      m.box(0, h - 1.4, 0, w + 0.8, 1.4, d + 0.8, redFire, { emi: 0.2 });
      m.box(0, h, 0, w + 1.0, 0.5, d + 1.0, roofDark);
      for (let i = -1; i <= 1; i++) {
        const bx = i * 11.2 - 3.2;
        m.box(bx, 0, d * 0.5 + 0.04, 8.8, 9.6, 0.24, redFire);
        m.box(bx, 0, d * 0.5 + 0.14, 8.0, 9.0, 0.18, metal);
        m.box(bx, 5.4, d * 0.5 + 0.24, 6.8, 1.8, 0.06, glass, { emi: 0.45 });
      }
      // Crew quarters door & windows on right (+X)
      m.box(16.8, 0, d * 0.5 + 0.05, 2.2, 4.4, 0.22, dark);
      m.box(16.8, 5.8, d * 0.5 + 0.05, 5.4, 2.6, 0.16, glass, { emi: 0.5 });
      break;
    }

    case 'parkinggarage': {
      // 3-level open parking garage section with concrete pillars, parapet walls, and ramps
      const w = 42, d = 28, lvlH = 6.2;
      for (let lvl = 0; lvl < 3; lvl++) {
        const y = lvl * lvlH;
        m.box(0, y, 0, w, 0.55, d, concrete);
        // Perimeter safety parapets on upper decks
        if (lvl > 0) {
          m.box(0, y + 0.55, d * 0.5 - 0.3, w, 1.65, 0.55, wallLight);
          m.box(0, y + 0.55, -d * 0.5 + 0.3, w, 1.65, 0.55, wallLight);
        }
        // Support pillars between levels
        if (lvl < 2) {
          for (const px of [-18, -6, 6, 18]) {
            for (const pz of [-11, 0, 11]) {
              m.box(px, y + 0.55, pz, 1.15, lvlH - 0.55, 1.15, concreteDark);
            }
          }
          // Sloped vehicle ramp connecting level `lvl` to `lvl + 1`
          const rz = lvl === 0 ? -4.5 : 4.5;
          m.box(0, y + lvlH * 0.5, rz, 14.0, 0.45, 5.6, concreteDark, { rz: lvl === 0 ? 0.42 : -0.42 });
        }
      }
      // Stairwell tower on left (-X) with entry door & windows
      m.box(-w * 0.5 - 2.2, 0, 8.5, 4.4, lvlH * 2 + 4.2, 5.4, wallGrey);
      m.box(-w * 0.5 - 2.2, 0, 11.25, 2.1, 4.2, 0.2, blue);
      m.box(-w * 0.5 - 2.2, 7.5, 11.25, 2.2, 3.2, 0.15, glass, { emi: 0.45 });
      break;
    }

    case 'rentalcarlot': {
      // Rental car office kiosk with illuminated canopy sign
      m.box(0, 0, -1.5, 11.0, 6.2, 7.5, wallWarm);
      m.box(0, 1.8, 2.3, 8.6, 2.8, 0.16, glass, { emi: 0.55 });
      m.box(-3.6, 0, 2.32, 2.1, 4.2, 0.22, blue);
      // Overhanging canopy roof & front fascia sign (+Z)
      m.box(0, 6.2, 1.2, 14.5, 0.65, 13.5, roofDark);
      m.box(0, 6.85, 1.2, 14.8, 1.15, 13.8, greenShop, { emi: 0.35 });
      m.box(0, 7.1, 8.15, 10.5, 0.65, 0.12, white, { emi: 0.75 });
      for (const px of [-6.4, 6.4]) {
        m.cyl(px, 0, 7.2, 0.55, 6.2, steel, { seg: 8 });
      }
      break;
    }

    case 'hotel': {
      // 5-story airport hotel block with entrance canopy and gridded windows
      const w = 44, d = 18, floors = 5, fH = 5.4, totalH = floors * fH;
      m.box(0, 0, 0, w, totalH, d, wallWarm);
      m.box(0, totalH, 0, w + 1.2, 0.85, d + 1.2, roofDark);
      // Ground floor lobby glass & entrance porte-cochere (+Z)
      m.box(0, 0.2, d * 0.5 + 0.05, 12.0, 4.2, 0.18, glass, { emi: 0.55 });
      m.box(0, 0, d * 0.5 + 0.14, 3.6, 3.8, 0.22, dark);
      m.box(0, 4.6, d * 0.5 + 2.8, 13.5, 0.55, 5.6, blue);
      for (const px of [-5.8, 5.8]) {
        m.cyl(px, 0, d * 0.5 + 5.1, 0.55, 4.6, steel, { seg: 8 });
      }
      // Upper 4 stories of windows on front (+Z) and back (-Z)
      for (let f = 1; f < floors; f++) {
        const wy = f * fH + 1.4;
        for (let c = -3; c <= 3; c++) {
          const wx = c * 5.6;
          m.box(wx, wy, d * 0.5 + 0.06, 3.2, 2.4, 0.12, glass, { emi: f % 2 === 0 ? 0.55 : 0.25 });
          m.box(wx, wy, -d * 0.5 - 0.06, 3.2, 2.4, 0.12, glass, { emi: 0.25 });
        }
      }
      break;
    }

    case 'gasstation': {
      // Gas station canopy with 4 fuel pumps and a convenience shop behind (-Z)
      // Convenience shop at z = -8.5
      m.box(0, 0, -8.5, 18.0, 6.4, 8.5, wallLight);
      m.box(0, 6.4, -8.5, 18.6, 0.75, 9.1, blue);
      m.box(0, 0, -4.2, 3.4, 4.2, 0.2, glass, { emi: 0.55 });
      m.box(-5.2, 1.4, -4.2, 4.8, 2.8, 0.15, glass, { emi: 0.5 });
      m.box(5.2, 1.4, -4.2, 4.8, 2.8, 0.15, glass, { emi: 0.5 });
      // Forecourt canopy at z = 3.5 supported by 4 columns
      m.box(0, 7.6, 3.5, 22.0, 0.65, 11.0, white);
      m.box(0, 8.25, 3.5, 22.4, 0.95, 11.4, redFire, { emi: 0.35 });
      for (const px of [-7.5, 7.5]) {
        for (const pz of [0.8, 6.2]) {
          m.cyl(px, 0, pz, 0.62, 7.6, white, { seg: 8 });
        }
      }
      // 4 fuel pump islands
      for (const ix of [-5.2, 5.2]) {
        for (const iz of [1.2, 5.8]) {
          m.box(ix, 0, iz, 1.35, 0.28, 3.2, concrete);
          m.box(ix, 0.28, iz, 0.92, 2.45, 0.75, blue);
          m.box(ix, 1.75, iz + 0.39, 0.68, 0.52, 0.06, warmGlow, { emi: 0.85 });
        }
      }
      break;
    }

    case 'towerbase': {
      // Air traffic control tower: base building, tall tapered shaft, angled glass cab on top
      m.box(0, 0, -1.5, 18.0, 7.5, 16.0, wallGrey);
      m.box(0, 0, 6.55, 3.2, 4.4, 0.22, dark);
      m.box(-5.5, 2.4, 6.55, 4.2, 2.4, 0.16, glass, { emi: 0.45 });
      m.box(5.5, 2.4, 6.55, 4.2, 2.4, 0.16, glass, { emi: 0.45 });
      // Tall control shaft rising from base to y = 42
      m.cyl(0, 7.5, 0, 6.2, 34.5, wallLight, { top: 0.78, seg: 10 });
      // Catwalk deck & flared glass control cab on top
      m.cyl(0, 42.0, 0, 8.6, 0.85, roofDark, { seg: 12 });
      m.cyl(0, 42.85, 0, 6.8, 4.6, glass, { top: 1.24, seg: 12, emi: 0.75 });
      m.cyl(0, 47.45, 0, 9.2, 0.95, roofDark, { seg: 12 });
      m.cyl(0, 48.4, 0, 0.35, 4.5, white, { seg: 6 });
      m.sph(0, 53.0, 0, 0.42, 0.42, 0.42, redFire, { tiny: true, emi: 1.8 });
      break;
    }

    // ================= AIRPORT INFRASTRUCTURE =================

    case 'fueltank': {
      // Large cylindrical fuel farm tank with containment berm, roof rail, and vertical ladder
      m.cyl(0, 0, 0, 14.5, 0.85, concrete, { seg: 16 });
      m.cyl(0, 0.85, 0, 12.6, 13.5, white, { seg: 16 });
      m.cyl(0, 11.2, 0, 12.75, 0.75, blue, { seg: 16 });
      m.cone(0, 14.35, 0, 12.8, 1.65, metal, { seg: 16 });
      // Vertical safety ladder on front (+Z)
      linkRod(m, [-0.42, 0.85, 6.45], [-0.42, 14.8, 6.45], 0.06, 0.06, steel, 6);
      linkRod(m, [0.42, 0.85, 6.45], [0.42, 14.8, 6.45], 0.06, 0.06, steel, 6);
      for (let r = 2; r <= 14; r += 1.5) {
        m.box(0, r, 6.45, 0.84, 0.07, 0.07, steel);
      }
      break;
    }

    case 'blastfence': {
      // Curved jet blast deflector fence section (14 units along X)
      const w = 14.0;
      for (const px of [-5.5, 0, 5.5]) {
        linkRod(m, [px, 0, -1.6], [px, 5.8, 0.6], 0.16, 0.14, steel, 6);
        linkRod(m, [px, 0, 1.4], [px, 3.2, 0.2], 0.14, 0.12, steel, 6);
      }
      // Louvered deflector vane panels curving upward toward +Z
      m.box(0, 0.4, -0.85, w, 2.4, 0.16, metal, { rx: -0.22 });
      m.box(0, 2.6, -0.25, w, 2.4, 0.16, shade(metal, 1.08), { rx: -0.48 });
      m.box(0, 4.6, 0.85, w, 2.0, 0.16, yellow, { rx: -0.78, emi: 0.25 });
      break;
    }

    case 'ilsarray': {
      // ILS localizer antenna array (row of red/white log-periodic antennas on frame)
      const w = 22.0;
      m.box(0, 0, 0, w, 0.28, 1.4, concrete);
      m.box(0, 1.45, 0, w - 0.6, 0.22, 0.28, steel);
      for (let i = -4; i <= 4; i++) {
        const ax = i * 2.4;
        m.cyl(ax, 0.28, 0, 0.16, 2.55, white, { seg: 6 });
        m.box(ax, 2.35, 0.45, 0.14, 0.72, 1.65, i % 2 === 0 ? redFire : white, { emi: 0.25 });
      }
      break;
    }

    case 'weatherstation': {
      // AWOS automated weather station with mast, wind vane, anemometer, and sensor box
      m.box(0, 0, 0, 2.4, 0.32, 2.4, concrete);
      m.cyl(0, 0.32, 0, 0.28, 9.5, white, { top: 0.62, seg: 8 });
      m.box(0, 2.4, 0.36, 1.15, 1.35, 0.56, metal);
      m.box(0, 4.6, 0.45, 1.35, 0.95, 0.12, blue, { rx: -0.45, emi: 0.35 });
      // Crossarm & wind instruments at top
      m.box(0, 9.6, 0, 2.6, 0.12, 0.12, steel);
      m.cyl(-1.2, 9.66, 0, 0.10, 0.55, orange, { seg: 6 });
      m.cyl(1.2, 9.66, 0, 0.10, 0.55, orange, { seg: 6 });
      m.box(1.2, 10.1, 0, 0.08, 0.24, 0.85, redFire);
      break;
    }

    case 'deicer': {
      // Aircraft deicing truck with articulated boom & enclosed operator basket
      for (const wz of [-2.3, -1.0, 2.2]) {
        for (const wx of [-1.25, 1.25]) {
          m.cyl(wx, 0, wz, 1.05, 0.44, tire, { axis: 'x', seg: 10 });
        }
      }
      m.box(0, 0.54, 0, 2.15, 0.36, 6.4, steel);
      m.box(0, 0.90, 2.25, 2.25, 1.45, 1.75, white);
      m.box(0, 1.78, 3.13, 1.92, 0.56, 0.12, glass, { emi: 0.25 });
      // Fluid tank & boom turret behind cab
      m.box(0, 0.90, -0.95, 2.22, 1.45, 3.6, orange);
      m.cyl(0, 2.35, -1.45, 0.95, 0.55, steel, { seg: 8 });
      // Articulated boom & operator bucket extending forward/up (+Z)
      linkRod(m, [0, 2.8, -1.45], [0, 5.4, -3.1], 0.18, 0.16, white, 6);
      linkRod(m, [0, 5.4, -3.1], [0, 7.2, 1.6], 0.15, 0.13, white, 6);
      m.box(0, 6.85, 2.15, 1.15, 1.15, 1.15, white);
      m.box(0, 7.45, 2.55, 0.95, 0.48, 0.42, glass, { emi: 0.4 });
      break;
    }

    case 'guardgate': {
      // Perimeter road security gate with guard shack and striped barrier arm
      m.box(-3.6, 0, 0, 3.4, 0.24, 3.2, concrete);
      m.box(-3.6, 0.24, 0, 3.2, 3.4, 3.0, wallLight);
      m.box(-3.6, 1.85, 1.52, 2.3, 1.05, 0.08, glass, { emi: 0.45 });
      m.box(-3.6, 1.85, -1.52, 2.3, 1.05, 0.08, glass, { emi: 0.45 });
      m.box(-2.0, 0, 0.6, 0.12, 2.6, 1.15, blue);
      m.box(-3.6, 3.64, 0, 3.65, 0.32, 3.45, roofDark);
      // Barrier gate pedestal & striped arm across roadway (+X)
      m.box(-1.1, 0, 1.45, 0.68, 1.45, 0.68, yellow);
      for (let s = 0; s < 9; s++) {
        m.box(-0.55 + s * 0.68, 1.22, 1.45, 0.68, 0.16, 0.16, s % 2 === 0 ? redFire : white, { emi: 0.2 });
      }
      break;
    }

    case 'utilityshed': {
      // Small corrugated metal utility shed with door and louver vent
      const w = 7.6, d = 6.2, h = 4.6;
      m.box(0, 0, 0, w, 0.22, d, concrete);
      m.box(0, 0.22, 0, w - 0.2, h, d - 0.2, metal);
      m.wedge(0, 0.22 + h, 0, w + 0.3, 1.15, d + 0.3, steel);
      // Front entry door & side vent (+Z)
      m.box(-1.35, 0.22, d * 0.5 - 0.05, 2.1, 3.85, 0.18, dark);
      m.box(1.65, 2.35, d * 0.5 - 0.05, 1.65, 1.25, 0.14, steel);
      break;
    }

    default: {
      m.box(0, 0, 0, 2, 2, 2, metal);
      break;
    }
  }

  return m;
}