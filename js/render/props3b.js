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

export function propMesh3B(kind, m = new MB()) {
  const poleGrey = '#8a9096';
  const steel = '#5c636c';
  const metal = '#8d959e';
  const dark = '#24272c';
  const tire = '#18191c';
  const yellow = '#e6b82e';
  const amber = '#f2c230';
  const redSign = '#c9473b';
  const greenSign = '#1f8a4c';
  const blueSign = '#2f68b8';
  const white = '#f3f4f6';
  const glass = '#98c7e8';
  const warmGlow = '#fff4c8';
  const concrete = '#8c9096';
  const concreteDark = '#62666c';
  const wood = '#7a5534';
  const luggageBlue = '#3e6fb8';
  const luggageRed = '#c9473b';
  const luggageGold = '#e0b23a';
  const fuelOrange = '#e8731c';
  const aviationWhite = '#e8ecf0';

  switch (kind) {
    case 'streetlight': {
      // Tall street light with curved arm extending toward +Z
      m.cyl(0, 0, 0, 0.72, 0.35, steel, { seg: 8 });
      m.cyl(0, 0.35, 0, 0.30, 8.2, poleGrey, { top: 0.65, seg: 8 });
      linkRod(m, [0, 8.45, 0], [0, 8.95, 0.85], 0.09, 0.08, poleGrey, 6);
      linkRod(m, [0, 8.95, 0.85], [0, 8.85, 1.85], 0.08, 0.07, poleGrey, 6);
      m.box(0, 8.65, 1.92, 0.88, 0.22, 0.56, dark);
      m.box(0, 8.56, 1.96, 0.74, 0.10, 0.42, warmGlow, { emi: 1.45 });
      break;
    }

    case 'doublestreetlight': {
      // Double-arm parking lot light pole (arms along +Z and -Z)
      m.cyl(0, 0, 0, 0.82, 0.42, steel, { seg: 8 });
      m.cyl(0, 0.42, 0, 0.34, 8.8, poleGrey, { top: 0.68, seg: 8 });
      for (const sz of [-1, 1]) {
        linkRod(m, [0, 9.1, 0], [0, 9.4, sz * 1.45], 0.08, 0.07, poleGrey, 6);
        m.box(0, 9.18, sz * 1.52, 0.96, 0.24, 0.62, dark);
        m.box(0, 9.08, sz * 1.56, 0.80, 0.10, 0.46, warmGlow, { emi: 1.45 });
      }
      break;
    }

    case 'trafficlight': {
      // Traffic light on a pole with red/amber/green signal heads
      m.cyl(0, 0, 0, 0.68, 0.25, steel, { seg: 8 });
      m.cyl(0, 0.25, 0, 0.24, 4.8, poleGrey, { seg: 8 });
      linkRod(m, [0, 4.65, 0], [0, 4.65, 1.25], 0.10, 0.09, poleGrey, 6);
      // Signal housing at end of arm
      m.box(0, 3.65, 1.32, 0.56, 1.42, 0.42, dark);
      m.sph(0, 4.68, 1.54, 0.26, 0.26, 0.12, redSign, { tiny: true, emi: 1.6 });
      m.sph(0, 4.22, 1.54, 0.26, 0.26, 0.12, amber, { tiny: true, emi: 1.5 });
      m.sph(0, 3.76, 1.54, 0.26, 0.26, 0.12, greenSign, { tiny: true, emi: 1.6 });
      break;
    }

    case 'stopsign': {
      // Octagonal stop sign on a post
      m.cyl(0, 0, 0, 0.42, 0.12, steel, { seg: 8 });
      m.cyl(0, 0.12, 0, 0.12, 3.6, poleGrey, { seg: 8 });
      m.cyl(0, 3.35, 0.08, 1.25, 0.08, redSign, { axis: 'z', seg: 8, emi: 0.45 });
      m.box(0, 3.96, 0.13, 0.68, 0.18, 0.03, white, { emi: 0.65 });
      break;
    }

    case 'roadsign': {
      // Green highway-style direction sign on two posts
      m.box(-1.55, 0, 0, 0.18, 3.6, 0.18, steel);
      m.box(1.55, 0, 0, 0.18, 3.6, 0.18, steel);
      m.box(0, 2.75, 0.11, 4.4, 1.45, 0.12, greenSign, { emi: 0.35 });
      m.box(0, 3.12, 0.18, 3.6, 0.26, 0.04, white, { emi: 0.6 });
      m.box(-0.55, 2.62, 0.18, 2.4, 0.22, 0.04, white, { emi: 0.5 });
      break;
    }

    case 'parkingmeter': {
      // Parking pay station kiosk
      m.box(0, 0, 0, 0.92, 0.16, 0.76, dark);
      m.box(0, 0.16, 0, 0.78, 2.35, 0.58, steel);
      m.box(0, 2.51, 0, 0.84, 0.14, 0.64, blueSign);
      m.box(0, 1.82, 0.30, 0.48, 0.42, 0.05, glass, { emi: 0.8 });
      m.box(0, 1.28, 0.32, 0.54, 0.22, 0.12, dark);
      break;
    }

    case 'busstop': {
      // Bus stop shelter with back wall, roof canopy, and bench
      m.box(0, 0, -1.05, 4.6, 3.6, 0.16, steel);
      m.box(0, 0.35, -0.96, 4.2, 2.75, 0.06, glass, { emi: 0.2 });
      m.box(0, 3.6, -0.15, 4.9, 0.22, 2.45, blueSign);
      m.box(0, 0.82, -0.65, 3.8, 0.14, 0.78, wood);
      m.box(-1.6, 0, -0.65, 0.14, 0.82, 0.78, steel);
      m.box(1.6, 0, -0.65, 0.14, 0.82, 0.78, steel);
      break;
    }

    case 'shuttlesign': {
      // Rental car / shuttle pickup sign on post
      m.cyl(0, 0, 0, 0.56, 0.14, dark, { seg: 8 });
      m.cyl(0, 0.14, 0, 0.14, 2.45, steel, { seg: 8 });
      m.box(0, 2.55, 0, 1.85, 1.05, 0.14, blueSign, { emi: 0.35 });
      m.box(0, 2.75, 0.08, 1.48, 0.24, 0.04, white, { emi: 0.6 });
      m.box(0, 2.32, 0.08, 1.15, 0.20, 0.04, amber, { emi: 0.6 });
      break;
    }

    case 'taxisign': {
      // Taxi stand sign on post
      m.cyl(0, 0, 0, 0.56, 0.14, dark, { seg: 8 });
      m.cyl(0, 0.14, 0, 0.14, 2.45, steel, { seg: 8 });
      m.box(0, 2.55, 0, 1.75, 1.02, 0.14, yellow, { emi: 0.35 });
      m.box(0, 2.72, 0.08, 1.38, 0.26, 0.04, dark);
      m.box(0, 2.30, 0.08, 0.95, 0.18, 0.04, dark);
      break;
    }

    case 'curbbollards': {
      // Row of 3 short concrete bollards along X
      for (const bx of [-2.2, 0, 2.2]) {
        m.cyl(bx, 0, 0, 0.54, 1.15, concrete, { seg: 8 });
        m.cyl(bx, 0.82, 0, 0.56, 0.14, yellow, { seg: 8, emi: 0.25 });
        m.sph(bx, 1.15, 0, 0.52, 0.20, 0.52, concreteDark, { lo: true });
      }
      break;
    }

    case 'speedbump': {
      // Yellow speed bump strip along X
      m.box(0, 0, 0, 5.4, 0.14, 0.72, yellow, { emi: 0.25 });
      for (let k = -2; k <= 2; k++) {
        m.box(k * 1.05, 0.12, 0, 0.42, 0.04, 0.74, dark);
      }
      break;
    }

    case 'firehydrant': {
      // Fire hydrant standing on y = 0
      m.cyl(0, 0, 0, 0.78, 0.18, steel, { seg: 10 });
      m.cyl(0, 0.18, 0, 0.56, 1.15, redSign, { seg: 10 });
      m.cyl(0, 0.88, 0, 0.24, 0.88, steel, { axis: 'x', seg: 8 });
      m.cyl(0, 0.88, 0.28, 0.22, 0.16, steel, { axis: 'z', seg: 8 });
      m.cyl(0, 1.33, 0, 0.62, 0.14, steel, { seg: 10 });
      m.sph(0, 1.47, 0, 0.52, 0.26, 0.52, redSign, { lo: true });
      break;
    }

    case 'dumpster': {
      // Dumpster with twin hinged lids
      m.box(0, 0, 0, 2.45, 1.75, 3.4, greenSign);
      m.box(0, 1.75, -0.82, 2.52, 0.16, 1.65, dark);
      m.box(0, 1.75, 0.82, 2.52, 0.16, 1.65, dark);
      for (const sx of [-1.26, 1.26]) {
        for (const sz of [-1.1, 1.1]) {
          m.box(sx, 1.15, sz, 0.12, 0.24, 0.28, steel);
        }
      }
      break;
    }

    case 'electricalbox': {
      // Utility electrical cabinet
      m.box(0, 0, 0, 1.85, 0.22, 1.15, concrete);
      m.box(0, 0.22, 0, 1.72, 2.25, 1.02, poleGrey);
      m.box(0, 0.30, 0.52, 1.56, 2.08, 0.05, metal);
      m.box(0.62, 1.25, 0.56, 0.10, 0.34, 0.08, dark);
      m.box(0, 2.15, 0.55, 0.46, 0.16, 0.04, yellow, { emi: 0.4 });
      break;
    }

    case 'manhole': {
      // Flat manhole cover on y = 0
      m.disc(0, 0, 0.95, 0.02, concreteDark, 14);
      m.disc(0, 0, 0.82, 0.03, dark, 14);
      m.disc(0, 0, 0.68, 0.04, steel, 12);
      break;
    }

    case 'parkingbooth': {
      // Parking garage toll booth with gate arm
      m.box(0, 0, -0.3, 2.6, 0.20, 2.4, concrete);
      m.box(0, 0.20, -0.3, 2.45, 2.55, 2.2, blueSign);
      m.box(0, 1.55, 0.81, 1.95, 0.85, 0.06, glass, { emi: 0.25 });
      m.box(0, 2.75, -0.3, 2.85, 0.22, 2.6, dark);
      // Gate arm unit beside booth (+X)
      m.box(1.95, 0, 1.35, 0.52, 1.18, 0.52, yellow);
      for (let s = 0; s < 6; s++) {
        m.box(2.35 + s * 0.52, 0.98, 1.35, 0.52, 0.14, 0.14, s % 2 === 0 ? redSign : white, { emi: 0.2 });
      }
      break;
    }

    case 'baggagetug': {
      // Airport baggage tug tractor
      for (const wx of [-0.95, 0.95]) {
        for (const wz of [-1.25, 1.25]) {
          m.cyl(wx, 0, wz, 0.68, 0.32, tire, { axis: 'x', seg: 10 });
          m.cyl(wx, 0.22, wz, 0.34, 0.34, yellow, { axis: 'x', seg: 8 });
        }
      }
      m.box(0, 0.36, 0, 1.72, 0.42, 3.35, yellow);
      m.box(0, 0.78, -0.45, 1.64, 0.92, 1.85, yellow);
      m.box(0, 1.70, -0.45, 1.56, 0.14, 1.75, dark);
      m.box(0, 1.22, 0.48, 1.46, 0.44, 0.08, glass, { rx: -0.25, emi: 0.25 });
      m.box(0, 0.68, 1.72, 0.65, 0.24, 0.16, dark);
      break;
    }

    case 'baggagecart': {
      // Open baggage cart trailer with luggage
      for (const wx of [-0.95, 0.95]) {
        for (const wz of [-1.45, 1.45]) {
          m.cyl(wx, 0, wz, 0.62, 0.30, tire, { axis: 'x', seg: 10 });
        }
      }
      m.box(0, 0.32, 0, 1.88, 0.22, 3.65, steel);
      // Low side rails
      m.box(-0.90, 0.54, 0, 0.10, 0.34, 3.55, metal);
      m.box(0.90, 0.54, 0, 0.10, 0.34, 3.55, metal);
      // Tow bar at +Z
      linkRod(m, [-0.45, 0.42, 1.82], [0, 0.32, 2.75], 0.05, 0.05, steel, 6);
      linkRod(m, [0.45, 0.42, 1.82], [0, 0.32, 2.75], 0.05, 0.05, steel, 6);
      // Suitcases seated on cart deck (y = 0.54)
      m.box(-0.35, 0.54, 0.55, 0.85, 0.55, 1.15, luggageBlue, { ry: 0.15 });
      m.box(0.38, 0.54, -0.35, 0.88, 0.58, 1.22, luggageRed, { ry: -0.22 });
      m.box(-0.22, 1.09, -0.55, 0.78, 0.48, 0.98, luggageGold, { ry: 0.32 });
      break;
    }

    case 'beltloader': {
      // Belt loader for aircraft (wheeled chassis + inclined conveyor boom)
      for (const wx of [-1.05, 1.05]) {
        for (const wz of [-1.85, 1.85]) {
          m.cyl(wx, 0, wz, 0.68, 0.32, tire, { axis: 'x', seg: 10 });
        }
      }
      m.box(0, 0.34, -0.35, 2.05, 0.88, 4.2, yellow);
      m.box(0, 1.22, 1.15, 1.85, 0.92, 1.25, yellow);
      m.box(0, 1.75, 1.78, 1.65, 0.42, 0.08, glass, { emi: 0.25 });
      // Inclined conveyor belt rising from rear (-Z) to front (+Z)
      linkRod(m, [-0.52, 1.35, -2.4], [0.52, 3.65, 2.8], 0.28, 0.28, dark, 8);
      m.box(0, 2.52, 0.2, 1.12, 0.16, 5.4, dark, { rx: 0.42 });
      break;
    }

    case 'fueltruck': {
      // Aircraft fuel truck (chassis, wheels, cab, cylindrical tank)
      for (const wz of [-2.4, -1.1, 2.2]) {
        for (const wx of [-1.25, 1.25]) {
          m.cyl(wx, 0, wz, 1.05, 0.44, tire, { axis: 'x', seg: 10 });
        }
      }
      m.box(0, 0.54, 0, 2.15, 0.36, 6.4, steel);
      m.box(0, 0.90, 2.25, 2.25, 1.45, 1.75, aviationWhite);
      m.box(0, 1.78, 3.13, 1.92, 0.56, 0.12, glass, { emi: 0.25 });
      m.cyl(0, 1.15, -0.85, 2.25, 4.4, aviationWhite, { axis: 'z', seg: 12 });
      m.box(0, 2.28, -0.85, 1.25, 0.16, 3.6, fuelOrange, { emi: 0.3 });
      break;
    }

    case 'foamtruck': {
      // Airport fire / rescue (ARFF) truck
      for (const wz of [-2.2, 2.1]) {
        for (const wx of [-1.32, 1.32]) {
          m.cyl(wx, 0, wz, 1.12, 0.46, tire, { axis: 'x', seg: 10 });
        }
      }
      m.box(0, 0.58, 0, 2.45, 1.65, 6.2, fuelOrange);
      m.box(0, 2.23, 1.45, 2.38, 0.48, 3.1, aviationWhite);
      m.box(0, 1.65, 3.12, 2.12, 0.68, 0.12, glass, { emi: 0.25 });
      // Roof water/foam turret cannon
      m.cyl(0, 2.71, 2.25, 0.42, 0.24, steel, { seg: 8 });
      m.cyl(0, 2.95, 2.48, 0.22, 0.85, metal, { axis: 'z', seg: 8 });
      break;
    }

    case 'runwaylight': {
      // Runway edge light on y = 0
      m.cyl(0, 0, 0, 0.56, 0.12, steel, { seg: 10 });
      m.cyl(0, 0.12, 0, 0.36, 0.18, yellow, { seg: 10 });
      m.sph(0, 0.34, 0, 0.30, 0.22, 0.30, warmGlow, { tiny: true, emi: 1.7 });
      break;
    }

    case 'taxiwaysign': {
      // Yellow/black taxiway sign on the ground
      m.box(-1.15, 0, 0, 0.14, 0.85, 0.14, steel);
      m.box(1.15, 0, 0, 0.14, 0.85, 0.14, steel);
      m.box(0, 0.36, 0, 2.65, 0.82, 0.18, yellow, { emi: 0.45 });
      m.box(-0.65, 0.77, 0.095, 0.85, 0.42, 0.03, dark);
      m.box(0.55, 0.77, 0.095, 0.95, 0.34, 0.03, dark);
      break;
    }

    case 'radar': {
      // Airport radar antenna on a mast
      m.box(0, 0, 0, 2.4, 0.28, 2.4, concrete);
      m.cyl(0, 0.28, 0, 0.72, 6.8, poleGrey, { top: 0.78, seg: 10 });
      m.cyl(0, 7.08, 0, 1.35, 0.85, aviationWhite, { seg: 10 });
      m.box(0, 7.93, 0, 4.8, 0.52, 0.78, aviationWhite, { ry: 0.35 });
      m.box(0, 8.22, 0, 4.6, 0.12, 0.22, fuelOrange, { ry: 0.35, emi: 0.45 });
      break;
    }

    case 'fence2': {
      // Perimeter fence section (10 units along X) with barbed wire on top
      const L = 10.0, h = 5.2, halfL = L * 0.5;
      for (const px of [-halfL, 0, halfL]) {
        m.box(px, 0, 0, 0.22, h, 0.22, poleGrey);
        linkRod(m, [px, h, 0], [px, h + 0.62, 0.52], 0.04, 0.04, steel, 6);
        linkRod(m, [px, h, 0], [px, h + 0.62, -0.52], 0.04, 0.04, steel, 6);
      }
      for (const y of [0.3, 2.65, 5.0]) {
        m.box(0, y, 0, L, 0.12, 0.12, metal);
      }
      for (let x = -halfL + 0.6; x < halfL - 0.2; x += 1.0) {
        m.box(x, 0.3, 0, 0.04, 4.7, 0.04, steel);
      }
      m.box(0, h + 0.60, 0.52, L, 0.03, 0.03, steel);
      m.box(0, h + 0.60, -0.52, L, 0.03, 0.03, steel);
      break;
    }

    default: {
      m.box(0, 0, 0, 1, 1, 1, metal);
      break;
    }
  }

  return m;
}