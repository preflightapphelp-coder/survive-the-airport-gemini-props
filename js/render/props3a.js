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

export function propMesh3A(kind, m = new MB()) {
  const frameDark = '#24272c';
  const steel = '#5c636c';
  const metal = '#8d959e';
  const wallCream = '#d8d2c6';
  const wallWarm = '#e4ded3';
  const blue = '#2f68b8';
  const blueBright = '#3d8cd9';
  const greenExit = '#22a858';
  const redAlarm = '#c9473b';
  const amber = '#f2c230';
  const white = '#f3f4f6';
  const glass = '#98c7e8';
  const warmGlow = '#fff4c8';
  const wood = '#7a5534';
  const leafMain = '#4e8a34';
  const leafHi = '#5f9c3e';
  const leafDark = '#3f752b';
  const soil = '#3b2b1e';
  const skyBlue = '#67a8e0';
  const sandCol = '#e6cf9c';
  const oceanBlue = '#286da8';
  const citySlate = '#465263';
  const chairBlue = '#2f4f7a';
  const counterTan = '#b59a6a';

  switch (kind) {
    case 'poster': {
      // Framed wall travel poster, back flat at z = 0 facing +z
      m.box(0, 0, 0, 1.85, 2.55, 0.08, frameDark);
      m.box(0, 0.10, 0.08, 1.62, 2.32, 0.03, white);
      // Beach + ocean + sky + sun blocks
      m.box(0, 1.52, 0.11, 1.44, 0.88, 0.02, skyBlue, { emi: 0.25 });
      m.sph(0.36, 1.66, 0.12, 0.28, 0.28, 0.04, amber, { tiny: true, emi: 0.9 });
      m.box(0, 0.92, 0.11, 1.44, 0.34, 0.02, oceanBlue, { emi: 0.15 });
      m.box(0, 0.62, 0.11, 1.44, 0.28, 0.02, sandCol);
      // City skyline silhouette along lower band
      m.box(-0.35, 0.24, 0.11, 0.32, 0.42, 0.02, citySlate);
      m.box(0.05, 0.24, 0.11, 0.38, 0.56, 0.02, citySlate);
      m.box(0.42, 0.24, 0.11, 0.28, 0.36, 0.02, citySlate);
      break;
    }

    case 'adbillboard': {
      // Large lit wall advertising lightbox, back flat at z = 0 facing +z
      m.box(0, 0, 0, 5.4, 3.2, 0.16, frameDark);
      m.box(0, 0.14, 0.16, 5.06, 2.88, 0.06, warmGlow, { emi: 1.15 });
      // Bold graphic blocks inside lightbox
      m.box(-1.25, 1.58, 0.22, 2.1, 1.55, 0.04, blueBright, { emi: 0.85 });
      m.box(1.15, 1.95, 0.22, 2.2, 0.62, 0.04, redAlarm, { emi: 0.85 });
      m.box(1.15, 1.15, 0.22, 2.2, 0.44, 0.04, amber, { emi: 0.85 });
      m.box(0, 0.42, 0.22, 4.4, 0.32, 0.04, frameDark);
      break;
    }

    case 'ceilinglight': {
      // Hanging pendant ceiling light (canopy at top, stem down to shade & bulb)
      m.cyl(0, 3.35, 0, 0.65, 0.12, frameDark, { seg: 10 });
      m.cyl(0, 2.35, 0, 0.08, 1.0, steel, { seg: 8 });
      m.cyl(0, 1.85, 0, 0.52, 0.52, metal, { top: 2.15, seg: 12 });
      m.sph(0, 1.80, 0, 0.72, 0.26, 0.72, warmGlow, { lo: true, emi: 1.5 });
      break;
    }

    case 'panellight': {
      // Recessed rectangular ceiling light panel (standing on y=0 for prop placement or ceiling-mounted look)
      m.box(0, 0, 0, 4.2, 0.16, 2.1, steel);
      m.box(0, 0.14, 0, 3.96, 0.06, 1.86, warmGlow, { emi: 1.35 });
      break;
    }

    case 'wallsconce': {
      // Wall-mounted light, backplate flat at z = 0 facing +z
      m.box(0, 0.55, 0, 0.32, 0.85, 0.08, steel);
      m.box(0, 0.82, 0.08, 0.14, 0.14, 0.34, metal);
      m.cyl(0, 0.76, 0.38, 0.28, 0.36, warmGlow, { top: 1.55, seg: 10, emi: 1.3 });
      break;
    }

    case 'exitsign': {
      // Hanging green EXIT sign on twin ceiling rods
      m.cyl(-0.65, 2.4, 0, 0.05, 0.9, steel, { seg: 6 });
      m.cyl(0.65, 2.4, 0, 0.05, 0.9, steel, { seg: 6 });
      m.box(0, 1.65, 0, 1.85, 0.75, 0.16, frameDark);
      m.box(0, 1.72, 0.08, 1.68, 0.58, 0.04, greenExit, { emi: 1.45 });
      m.box(0, 1.72, 0.12, 1.25, 0.26, 0.03, white, { emi: 0.9 });
      break;
    }

    case 'gatesign': {
      // Hanging gate number sign: blue box with white square for number
      m.cyl(-0.85, 2.4, 0, 0.06, 0.95, steel, { seg: 6 });
      m.cyl(0.85, 2.4, 0, 0.06, 0.95, steel, { seg: 6 });
      m.box(0, 1.35, 0, 2.35, 1.05, 0.22, blue, { emi: 0.45 });
      m.box(-0.62, 1.44, 0.11, 0.76, 0.76, 0.04, white, { emi: 0.7 });
      m.box(-0.62, 1.44, 0.15, 0.36, 0.42, 0.03, frameDark);
      m.box(0.32, 1.46, 0.11, 1.15, 0.26, 0.04, white, { emi: 0.5 });
      break;
    }

    case 'wayfinding': {
      // Overhead hanging direction sign with arrow shapes
      m.cyl(-1.45, 2.5, 0, 0.06, 1.0, steel, { seg: 6 });
      m.cyl(1.45, 2.5, 0, 0.06, 1.0, steel, { seg: 6 });
      m.box(0, 1.55, 0, 3.8, 0.95, 0.20, frameDark);
      m.box(0, 1.62, 0.10, 3.56, 0.76, 0.04, blue, { emi: 0.5 });
      // Right-pointing arrow bar + chevron head
      m.box(0.85, 1.62, 0.14, 0.95, 0.16, 0.04, white, { emi: 0.85 });
      m.box(1.32, 1.68, 0.14, 0.36, 0.14, 0.04, white, { rz: -0.65, emi: 0.85 });
      m.box(1.32, 1.56, 0.14, 0.36, 0.14, 0.04, white, { rz: 0.65, emi: 0.85 });
      // Left text bar
      m.box(-0.65, 1.62, 0.14, 1.35, 0.22, 0.04, white, { emi: 0.6 });
      break;
    }

    case 'restroomsign': {
      // Restroom sign with man and woman figure shapes, back flat at z = 0
      m.box(0, 0.45, 0, 2.35, 1.35, 0.10, blue, { emi: 0.35 });
      // Man figure on left (-0.55)
      m.sph(-0.55, 1.42, 0.12, 0.24, 0.24, 0.06, white, { tiny: true, emi: 0.7 });
      m.box(-0.55, 0.88, 0.10, 0.32, 0.42, 0.06, white, { emi: 0.7 });
      m.box(-0.64, 0.54, 0.10, 0.11, 0.36, 0.06, white, { emi: 0.7 });
      m.box(-0.46, 0.54, 0.10, 0.11, 0.36, 0.06, white, { emi: 0.7 });
      // Woman figure on right (+0.55)
      m.sph(0.55, 1.42, 0.12, 0.24, 0.24, 0.06, white, { tiny: true, emi: 0.7 });
      m.cone(0.55, 0.74, 0.10, 0.48, 0.56, white, { seg: 8, emi: 0.7 });
      break;
    }

    case 'gatedesk': {
      // Gate agent podium/desk with monitor
      m.box(0, 0, 0, 3.2, 1.75, 1.45, wallWarm);
      m.box(0, 1.75, 0.06, 3.36, 0.16, 1.62, blue, { emi: 0.3 });
      m.box(0, 0.75, 0.73, 2.6, 0.72, 0.05, chairBlue);
      m.cyl(-0.85, 1.91, -0.15, 0.20, 0.38, steel, { seg: 8 });
      m.box(-0.85, 2.28, -0.15, 1.15, 0.76, 0.12, frameDark);
      m.box(-0.85, 2.32, -0.08, 1.02, 0.62, 0.04, glass, { emi: 0.8 });
      break;
    }

    case 'boardingsign': {
      // Standing boarding-group lane sign
      m.cyl(0, 0, 0, 0.92, 0.14, frameDark, { seg: 12 });
      m.cyl(0, 0.14, 0, 0.14, 1.85, steel, { seg: 10 });
      m.box(0, 1.98, 0, 1.15, 1.45, 0.14, blue);
      m.box(0, 2.42, 0.07, 0.96, 0.42, 0.04, amber, { emi: 0.65 });
      m.box(0, 1.72, 0.07, 0.82, 0.56, 0.04, white, { emi: 0.5 });
      break;
    }

    case 'trashrecycle': {
      // 3-bin trash/recycle station along X
      const binCols = [frameDark, blue, greenExit];
      const lidCols = [steel, blueBright, leafHi];
      for (let i = 0; i < 3; i++) {
        const bx = (i - 1) * 1.12;
        m.box(bx, 0, 0, 0.98, 1.42, 0.92, binCols[i]);
        m.box(bx, 1.42, 0, 1.04, 0.14, 0.98, lidCols[i]);
        m.box(bx, 1.32, 0.465, 0.56, 0.18, 0.04, frameDark);
      }
      break;
    }

    case 'waterfountain': {
      // Wall drinking fountain with bottle filler, back at z = 0 facing +z
      m.box(0, 0.55, 0, 0.95, 1.55, 0.14, steel);
      m.box(0, 0.62, 0.14, 0.86, 0.68, 0.68, metal);
      m.box(0, 1.24, 0.18, 0.72, 0.08, 0.56, steel);
      m.cyl(0.18, 1.32, 0.42, 0.06, 0.14, steel, { seg: 6 });
      // Bottle filler unit above fountain
      m.box(0, 1.32, 0.14, 0.68, 0.76, 0.34, metal);
      m.box(0, 1.42, 0.31, 0.48, 0.42, 0.04, glass, { emi: 0.45 });
      break;
    }

    case 'clock': {
      // Wall clock, back at z = 0 facing +z
      m.cyl(0, 0.95, 0.10, 1.45, 0.20, frameDark, { axis: 'z', seg: 16 });
      m.cyl(0, 0.95, 0.16, 1.26, 0.10, white, { axis: 'z', seg: 16, emi: 0.45 });
      m.box(0.14, 0.98, 0.23, 0.42, 0.05, 0.03, frameDark, { rz: 0.35 });
      m.box(-0.08, 1.12, 0.24, 0.05, 0.34, 0.03, frameDark, { rz: 0.5 });
      break;
    }

    case 'columnwrap': {
      // Decorative terminal support column standing on y = 0
      m.cyl(0, 0, 0, 2.55, 0.32, steel, { seg: 12 });
      m.cyl(0, 0.32, 0, 2.15, 6.2, wallCream, { seg: 12 });
      for (const sy of [1.8, 3.6, 5.4]) {
        m.cyl(0, sy, 0, 2.24, 0.14, blue, { seg: 12, emi: 0.2 });
      }
      break;
    }

    case 'flightscreen': {
      // Standing gate flight info screen
      m.box(0, 0, 0, 1.15, 0.14, 0.95, steel);
      m.box(0, 0.14, 0, 0.34, 2.45, 0.28, frameDark);
      m.box(0, 2.55, 0, 2.65, 1.52, 0.22, frameDark);
      m.box(0, 2.60, 0.11, 2.44, 1.32, 0.05, blueBright, { emi: 0.95 });
      for (let r = 0; r < 3; r++) {
        m.box(0, 2.18 + r * 0.38, 0.14, 2.15, 0.18, 0.03, amber, { emi: 0.7 });
      }
      break;
    }

    case 'escalator': {
      // Escalator segment rising along +Z
      const len = 7.2, topY = 2.6;
      for (const sx of [-1.05, 1.05]) {
        linkRod(m, [sx, 0.18, -len * 0.45], [sx, topY + 0.18, len * 0.45], 0.22, 0.22, steel, 8);
        linkRod(m, [sx, 1.25, -len * 0.45], [sx, topY + 1.25, len * 0.45], 0.08, 0.08, frameDark, 6, 0.3);
      }
      for (let s = 0; s < 10; s++) {
        const t = s / 9;
        const sy = 0.24 + t * topY;
        const sz = -len * 0.42 + t * (len * 0.84);
        m.box(0, sy, sz, 1.78, 0.16, 0.78, s % 2 === 0 ? metal : steel);
      }
      break;
    }

    case 'elevator': {
      // Elevator doors with frame and call buttons, back at z = 0 facing +z
      m.box(0, 0, 0, 3.2, 4.4, 0.28, steel);
      m.box(0, 0, 0.14, 2.65, 4.05, 0.12, frameDark);
      m.box(-0.66, 0, 0.20, 1.28, 3.98, 0.08, metal);
      m.box(0.66, 0, 0.20, 1.28, 3.98, 0.08, metal);
      m.box(0, 4.05, 0.22, 2.75, 0.34, 0.14, frameDark);
      m.box(0, 4.10, 0.29, 0.85, 0.22, 0.04, amber, { emi: 0.85 });
      // Call button plate beside door (+X)
      m.box(1.88, 1.85, 0.16, 0.26, 0.56, 0.08, steel);
      m.sph(1.88, 2.22, 0.21, 0.08, 0.08, 0.04, warmGlow, { tiny: true, emi: 1.0 });
      m.sph(1.88, 2.02, 0.21, 0.08, 0.08, 0.04, warmGlow, { tiny: true, emi: 1.0 });
      break;
    }

    case 'movingwalkway': {
      // Moving walkway segment along Z
      const len = 8.4;
      m.box(0, 0, 0, 2.35, 0.28, len, steel);
      m.box(0, 0.28, 0, 1.85, 0.08, len - 0.1, frameDark);
      for (const sx of [-1.05, 1.05]) {
        m.box(sx, 0.28, 0, 0.14, 1.45, len, glass, { emi: 0.2 });
        m.box(sx, 1.73, 0, 0.18, 0.10, len, frameDark, { emi: 0.25 });
      }
      break;
    }

    case 'foodcounter': {
      // Food court counter with overhead menu boards
      m.box(0, 0, 0, 6.2, 1.9, 1.85, counterTan);
      m.box(0, 1.9, 0.05, 6.4, 0.18, 2.02, wood);
      m.box(0, 2.08, 0.78, 5.8, 0.10, 0.28, redAlarm, { emi: 0.3 });
      // Twin overhead menu boards on support posts
      for (const sx of [-1.65, 1.65]) {
        m.cyl(sx - 0.8, 2.08, -0.65, 0.12, 1.65, steel, { seg: 6 });
        m.cyl(sx + 0.8, 2.08, -0.65, 0.12, 1.65, steel, { seg: 6 });
        m.box(sx, 3.65, -0.65, 2.45, 1.15, 0.16, frameDark);
        m.box(sx, 3.65, -0.56, 2.22, 0.92, 0.04, warmGlow, { emi: 0.95 });
        m.box(sx, 3.92, -0.53, 1.85, 0.18, 0.03, redAlarm, { emi: 0.7 });
      }
      break;
    }

    case 'shelving': {
      // Convenience store shelf unit with products
      const w = 3.4, d = 1.15, h = 3.4;
      for (const sx of [-w * 0.46, w * 0.46]) {
        for (const sz of [-d * 0.42, d * 0.42]) {
          m.box(sx, 0, sz, 0.12, h, 0.12, steel);
        }
      }
      m.box(0, 0.12, -d * 0.44, w, h - 0.12, 0.06, wallCream);
      const prodCols = [redAlarm, blueBright, amber, greenExit, counterTan];
      for (let tier = 0; tier < 4; tier++) {
        const sy = 0.45 + tier * 0.82;
        m.box(0, sy, 0, w, 0.08, d, metal);
        for (let k = 0; k < 6; k++) {
          const px = -1.25 + k * 0.50;
          const col = prodCols[(tier + k) % prodCols.length];
          m.box(px, sy + 0.08, 0.12, 0.34, 0.44, 0.36, col, { emi: 0.15 });
        }
      }
      break;
    }

    case 'loungechair': {
      // Padded lounge armchair
      m.box(0, 0, 0, 1.55, 0.16, 1.55, steel);
      m.box(0, 0.16, 0.04, 1.52, 0.68, 1.48, chairBlue);
      m.box(0, 0.84, -0.52, 1.52, 0.92, 0.36, shade(chairBlue, 1.1), { rx: -0.12 });
      m.box(-0.68, 0.84, 0.06, 0.28, 0.46, 1.38, shade(chairBlue, 0.88));
      m.box(0.68, 0.84, 0.06, 0.28, 0.46, 1.38, shade(chairBlue, 0.88));
      break;
    }

    case 'plantpot': {
      // Tall potted indoor plant
      m.cyl(0, 0, 0, 1.25, 1.15, wood, { top: 1.22, seg: 10 });
      m.cyl(0, 1.12, 0, 1.18, 0.08, soil, { seg: 10 });
      m.cyl(0, 1.16, 0, 0.26, 2.25, wood, { top: 0.65, seg: 7 });
      m.sph(0, 3.25, 0, 2.25, 1.85, 2.25, leafMain, { lo: true });
      m.sph(0.45, 3.75, 0.25, 1.45, 1.35, 1.45, leafHi, { lo: true });
      m.sph(-0.42, 3.55, -0.28, 1.35, 1.25, 1.35, leafDark, { lo: true });
      break;
    }

    case 'firealarm': {
      // Fire alarm pull station with strobe, back at z = 0 facing +z
      m.box(0, 0.55, 0, 0.46, 0.68, 0.14, redAlarm, { emi: 0.45 });
      m.box(0, 0.64, 0.14, 0.34, 0.44, 0.06, shade(redAlarm, 1.2), { emi: 0.65 });
      m.box(0, 0.88, 0.17, 0.24, 0.08, 0.03, white, { emi: 0.7 });
      // Strobe beacon mounted above pull box
      m.box(0, 1.28, 0.04, 0.36, 0.36, 0.16, frameDark);
      m.sph(0, 1.46, 0.12, 0.24, 0.24, 0.24, warmGlow, { tiny: true, emi: 1.8 });
      break;
    }

    case 'cctv': {
      // Ceiling CCTV security camera (bracket at top y=2.2 or mounted on post)
      m.cyl(0, 0, 0, 0.52, 0.10, frameDark, { seg: 8 });
      m.cyl(0, 0.10, 0, 0.10, 1.65, steel, { seg: 6 });
      m.box(0, 1.72, 0.08, 0.24, 0.24, 0.26, frameDark);
      m.cyl(0, 1.62, 0.24, 0.26, 0.56, white, { axis: 'z', rx: 0.28, seg: 10 });
      m.cyl(0, 1.54, 0.51, 0.22, 0.06, frameDark, { axis: 'z', rx: 0.28, seg: 10 });
      m.sph(0, 1.54, 0.54, 0.12, 0.12, 0.08, redAlarm, { tiny: true, emi: 1.5 });
      break;
    }

    default: {
      m.box(0, 0, 0, 1, 1, 1, metal);
      break;
    }
  }

  return m;
}