import { MB, hex, shade, mix } from '../engine/mesh.js';

const concrete = '#9a9a96';
const yellow = '#d8b020';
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

// Helper for a jerry can standing on y = 0
function addJerryCan(m, x, y, z, yaw, col, o = {}) {
  const cY = Math.cos(yaw), sY = Math.sin(yaw);
  const p = (lx, ly, lz) => [x + lx * cY + lz * sY, y + ly, z - lx * sY + lz * cY];
  const b0 = p(0, 0, 0);
  m.box(b0[0], b0[1], b0[2], 0.52, 0.78, 0.34, col, { ry: yaw, rx: o.rx || 0, rz: o.rz || 0 });
  const top = p(0, 0.76, 0);
  m.box(top[0], top[1], top[2], 0.46, 0.08, 0.28, shade(col, 0.82), { ry: yaw, rx: o.rx || 0, rz: o.rz || 0 });
  const cap = p(0.10, 0.84, 0.04);
  m.cyl(cap[0], cap[1], cap[2], 0.10, 0.10, '#24272C', { seg: 6 });
}

export function propMesh2Military(kind, m = new MB()) {
  const od = '#4B5320';
  const odLight = shade(od, 1.18);
  const odDark = shade(od, 0.72);
  const tan = '#C2B280';
  const tanDark = shade(tan, 0.76);
  const gunmetal = '#25282E';
  const steel = '#5C636C';
  const dark = '#1D1F24';
  const tire = '#18191C';
  const glass = '#7DA7C4';
  const wood = '#7A5534';
  const sand = '#B8A074';
  const scorch = '#1A1817';
  const ember = '#FF5A1F';

  switch (kind) {
    case 'tank': {
      // Abrams-like main battle tank: tracks, road wheels, hull, turret, main cannon
      const hullCol = tan;
      for (const sx of [-1.45, 1.45]) {
        // Continuous track loop & side skirt
        m.box(sx, 0.0, 0, 0.68, 0.88, 5.6, tire);
        m.box(sx + sx * 0.16, 0.56, 0, 0.14, 0.44, 5.4, hullCol);
        for (let wz = -2.1; wz <= 2.1; wz += 0.7) {
          m.cyl(sx + sx * 0.12, 0.12, wz, 0.62, 0.22, steel, { axis: 'x', seg: 8 });
        }
      }
      // Lower & upper glacis hull
      m.box(0, 0.45, 0, 2.35, 0.68, 5.4, hullCol);
      m.box(0, 1.12, 0.25, 2.45, 0.42, 4.9, hullCol, { rx: 0.05 });
      m.wedge(0, 0.82, 2.75, 2.35, 0.65, 1.15, hullCol);
      // Turret bustle & sloped front cheeks
      m.box(0, 1.52, -0.25, 2.25, 0.78, 3.2, hullCol);
      m.box(-0.78, 1.54, 1.45, 0.76, 0.72, 0.95, tanDark, { ry: -0.22, rx: 0.08 });
      m.box(0.78, 1.54, 1.45, 0.76, 0.72, 0.95, tanDark, { ry: 0.22, rx: 0.08 });
      // Commander cupola & roof MG
      m.cyl(-0.55, 2.28, -0.15, 0.68, 0.24, odDark, { seg: 8 });
      m.cyl(0.55, 2.28, 0.25, 0.12, 1.15, gunmetal, { axis: 'z', seg: 6 });
      // 120mm smoothbore gun barrel + thermal sleeve + bore evacuator
      m.cyl(0, 1.78, 1.55, 0.36, 0.65, gunmetal, { axis: 'z', seg: 8 });
      m.cyl(0, 1.78, 3.25, 0.22, 3.2, gunmetal, { axis: 'z', seg: 8 });
      m.cyl(0, 1.78, 3.45, 0.34, 0.68, shade(gunmetal, 1.25), { axis: 'z', seg: 8 });
      break;
    }

    case 'humvee': {
      // Military Humvee with roof gun ring & mounted heavy machine gun
      for (const wx of [-1.18, 1.18]) {
        for (const wz of [-1.55, 1.55]) {
          m.cyl(wx, 0, wz, 0.86, 0.42, tire, { axis: 'x', seg: 10 });
          m.cyl(wx, 0.14, wz, 0.42, 0.44, odDark, { axis: 'x', seg: 8 });
        }
      }
      // Chassis, sloped hood (+Z), cabin & doors
      m.box(0, 0.48, 0, 2.05, 0.36, 4.35, odDark);
      m.box(0, 0.84, 1.15, 1.98, 0.56, 1.85, od, { rx: 0.10 });
      m.box(0, 0.84, -0.75, 2.02, 1.12, 2.15, od);
      // Windshield & side glass
      m.box(0, 1.48, 0.38, 1.76, 0.52, 0.12, glass, { rx: -0.35, emi: 0.2 });
      m.box(-1.02, 1.44, -0.55, 0.08, 0.46, 1.45, glass, { emi: 0.2 });
      m.box(1.02, 1.44, -0.55, 0.08, 0.46, 1.45, glass, { emi: 0.2 });
      // Roof gun ring turret + gunmetal MG
      m.cyl(0, 1.96, -0.45, 1.05, 0.28, gunmetal, { seg: 10 });
      m.box(0, 2.24, -0.45, 0.28, 0.24, 0.85, gunmetal);
      m.cyl(0, 2.28, 0.28, 0.10, 1.15, gunmetal, { axis: 'z', seg: 6 });
      break;
    }

    case 'humveewreck': {
      // Crashed / burned-out Humvee, tilted, doors open, dark scorched colors
      const rx = 0.06, rz = -0.14;
      for (const wx of [-1.18, 1.18]) {
        for (const wz of [-1.55, 1.55]) {
          if (wx < 0 && wz > 0) continue; // missing front-left wheel
          m.cyl(wx, 0, wz, 0.84, 0.40, tire, { axis: 'x', seg: 8 });
        }
      }
      m.box(0, 0.46, 0, 2.05, 0.38, 4.3, scorch, { rx, rz });
      m.box(0, 0.82, 1.12, 1.96, 0.54, 1.82, scorch, { rx: rx + 0.12, rz });
      m.box(0, 0.82, -0.75, 2.0, 1.05, 2.1, scorch, { rx, rz });
      // Swung-open doors
      m.box(-1.38, 0.86, -0.45, 0.12, 0.96, 1.35, scorch, { ry: 0.65, rz });
      m.box(1.36, 0.86, -0.55, 0.12, 0.96, 1.35, scorch, { ry: -0.55, rz });
      // Damaged gun ring & smoldering ember spot
      m.cyl(0, 1.86, -0.45, 1.0, 0.24, dark, { seg: 8, rz });
      m.sph(0.25, 0.95, 0.85, 0.65, 0.22, 0.65, ember, { tiny: true, emi: 1.2 });
      break;
    }

    case 'helicopter': {
      // Black Hawk-style transport helicopter, landed on y=0, main & tail rotors
      // Landing gear struts & wheels grounded at y = 0
      for (const sx of [-1.15, 1.15]) {
        for (const sz of [-1.25, 1.35]) {
          m.cyl(sx, 0, sz, 0.44, 0.26, tire, { axis: 'x', seg: 8 });
          linkRod(m, [sx, 0.20, sz], [sx * 0.72, 1.25, sz * 0.75], 0.07, 0.06, steel, 6);
        }
      }
      // Fuselage body, cockpit nose (+Z), engine pods, and tail boom (-Z)
      m.box(0, 1.15, 0.35, 2.25, 1.55, 4.6, od);
      m.sph(0, 1.25, 2.55, 2.05, 1.45, 2.2, od, { lo: true });
      m.box(0, 1.48, 2.65, 1.72, 0.68, 1.35, glass, { rx: 0.18, emi: 0.25 });
      for (const sx of [-0.82, 0.82]) {
        m.cyl(sx, 1.98, 0.15, 0.68, 1.75, odDark, { axis: 'z', seg: 8 });
      }
      // Tapered tail boom & vertical stabilizer
      linkRod(m, [0, 1.45, -1.85], [0, 1.85, -6.4], 0.52, 0.24, od, 8);
      m.wedge(0, 1.85, -6.35, 0.22, 1.75, 1.25, odDark, { ry: Math.PI * 0.5 });
      // Main rotor mast & 4 blades
      m.cyl(0, 2.68, 0.25, 0.24, 0.65, steel, { seg: 8 });
      for (let b = 0; b < 4; b++) {
        const yaw = (b / 4) * Math.PI * 2 + 0.25;
        const cY = Math.cos(yaw), sY = Math.sin(yaw);
        m.box(sY * 3.4, 3.28, 0.25 + cY * 3.4, 0.36, 0.06, 6.6, gunmetal, { ry: yaw });
      }
      // Tail rotor hub & blades
      m.cyl(0.18, 2.65, -6.45, 0.18, 0.36, steel, { axis: 'x', seg: 6 });
      m.box(0.22, 2.65, -6.45, 0.05, 1.65, 0.22, gunmetal);
      break;
    }

    case 'helicrash': {
      // Crashed helicopter: main body tilted on ground, tail broken off apart, bent blades, scorch
      m.disc(0, 0.35, 3.2, 0.01, scorch, 12);
      m.box(0, 0.35, 0.45, 2.25, 1.45, 4.4, odDark, { rx: 0.16, rz: -0.22 });
      m.sph(-0.15, 0.65, 2.45, 2.0, 1.35, 2.0, odDark, { lo: true });
      m.box(-0.12, 1.05, 2.55, 1.65, 0.55, 1.15, dark, { rx: 0.25, rz: -0.22 });
      // Bent main rotor blades resting near ground
      m.box(1.85, 0.18, 1.45, 0.34, 0.06, 4.6, gunmetal, { ry: 0.55, rx: 0.14 });
      m.box(-2.10, 0.14, -1.15, 0.34, 0.06, 4.2, gunmetal, { ry: -0.42, rz: 0.12 });
      // Broken-off tail section lying apart at (-3.6, 0, -3.4)
      linkRod(m, [-3.6, 0.32, -2.2], [-3.8, 0.28, -5.2], 0.42, 0.22, odDark, 7);
      m.box(-3.8, 0.42, -5.2, 0.20, 1.35, 1.05, scorch, { rz: 0.35 });
      m.sph(0.2, 0.55, 0.8, 0.85, 0.24, 0.85, ember, { tiny: true, emi: 1.3 });
      break;
    }

    case 'apc': {
      // 8-wheeled armored personnel carrier
      const apcCol = od;
      for (const wz of [-2.1, -0.7, 0.7, 2.1]) {
        for (const wx of [-1.38, 1.38]) {
          m.cyl(wx, 0, wz, 0.92, 0.42, tire, { axis: 'x', seg: 10 });
          m.cyl(wx, 0.14, wz, 0.46, 0.44, odDark, { axis: 'x', seg: 8 });
        }
      }
      // Armored hull & sloped front nose
      m.box(0, 0.55, 0, 2.45, 1.25, 5.6, apcCol);
      m.wedge(0, 0.55, 2.85, 2.42, 0.95, 1.25, apcCol);
      m.box(0, 1.38, 2.15, 1.85, 0.42, 0.14, glass, { rx: -0.25, emi: 0.2 });
      // Roof weapons station
      m.cyl(0, 1.80, -0.15, 1.15, 0.45, odLight, { seg: 8 });
      m.box(0, 2.25, -0.15, 0.55, 0.38, 0.85, gunmetal);
      m.cyl(0, 2.32, 0.52, 0.11, 1.15, gunmetal, { axis: 'z', seg: 6 });
      break;
    }

    case 'militarytruck': {
      // Canvas-covered army cargo truck
      for (const wz of [-2.35, -1.15, 2.15]) {
        for (const wx of [-1.25, 1.25]) {
          m.cyl(wx, 0, wz, 1.05, 0.44, tire, { axis: 'x', seg: 10 });
          m.cyl(wx, 0.16, wz, 0.50, 0.46, odDark, { axis: 'x', seg: 8 });
        }
      }
      m.box(0, 0.56, 0, 2.15, 0.36, 6.2, odDark);
      // Forward cab (+Z)
      m.box(0, 0.92, 2.15, 2.25, 1.38, 1.75, od);
      m.box(0, 1.78, 2.85, 1.92, 0.56, 0.14, glass, { rx: -0.12, emi: 0.2 });
      // Cargo bed & arched olive canvas cover (-Z)
      m.box(0, 0.92, -0.95, 2.32, 0.56, 4.15, odDark);
      m.arch(0, 1.48, -0.95, 2.28, 1.35, 4.05, odLight);
      break;
    }

    case 'sandbagbunker': {
      // Curved sandbag machine-gun nest open toward -Z / partially enclosing +Z
      const segs = 9, rX = 2.65, rZ = 2.15;
      for (let row = 0; row < 4; row++) {
        const y = row * 0.28;
        for (let i = 0; i <= segs; i++) {
          const a = -Math.PI * 0.15 + (i / segs) * Math.PI * 1.3 + (row % 2) * 0.08;
          const bx = Math.cos(a) * rX;
          const bz = Math.sin(a) * rZ;
          const bagCol = (row + i) % 2 === 0 ? sand : shade(sand, 0.88);
          m.sph(bx, y + 0.16, bz, 0.96, 0.34, 0.58, bagCol, { lo: true, ry: -a });
        }
      }
      // Tripod & heavy machine gun inside nest
      m.box(0, 0, 0.25, 0.24, 1.05, 0.24, gunmetal);
      m.box(0, 1.05, 0.25, 0.26, 0.22, 0.82, gunmetal);
      m.cyl(0, 1.10, 0.92, 0.10, 1.15, gunmetal, { axis: 'z', seg: 6 });
      break;
    }

    case 'hesco': {
      // Row of 3 HESCO barrier baskets (wire mesh / sand-filled boxes along X)
      for (let i = -1; i <= 1; i++) {
        const hx = i * 2.15;
        m.box(hx, 0, 0, 2.08, 1.85, 1.75, sand);
        // Wire-mesh frame ribs & corner posts
        m.box(hx, 0.92, 0, 2.12, 1.88, 1.78, steel);
        m.box(hx, 0.05, 0, 2.14, 0.08, 1.80, dark);
        m.box(hx, 1.80, 0, 2.14, 0.08, 1.80, dark);
      }
      break;
    }

    case 'checkpoint': {
      // Military checkpoint booth with striped boom barrier
      m.box(0, 0, -0.4, 2.8, 0.22, 2.4, concrete);
      m.box(0, 0.22, -0.4, 2.65, 2.65, 2.25, od);
      m.box(0, 1.65, 0.74, 2.15, 0.88, 0.08, glass, { emi: 0.25 });
      m.box(0, 2.87, -0.4, 3.05, 0.24, 2.65, odDark);
      // Boom barrier pedestal & striped arm extending along +X
      m.box(2.2, 0, 1.45, 0.55, 1.25, 0.55, yellow);
      for (let s = 0; s < 7; s++) {
        m.box(2.65 + s * 0.52, 1.05, 1.45, 0.52, 0.14, 0.14, s % 2 === 0 ? '#E8382E' : '#F3F4F6', { emi: 0.2 });
      }
      break;
    }

    case 'watchtower': {
      // Guard watchtower on 4 legs with platform, railings, roof & ladder
      for (const lx of [-1.35, 1.35]) {
        for (const lz of [-1.35, 1.35]) {
          linkRod(m, [lx * 1.15, 0, lz * 1.15], [lx * 0.92, 4.2, lz * 0.92], 0.12, 0.11, wood, 6);
        }
      }
      // Elevated deck, waist rail & sloped roof
      m.box(0, 4.15, 0, 3.1, 0.24, 3.1, wood);
      m.box(0, 5.25, 1.45, 3.05, 0.14, 0.12, od);
      m.box(0, 5.25, -1.45, 3.05, 0.14, 0.12, od);
      m.box(-1.45, 5.25, 0, 0.12, 0.14, 3.05, od);
      m.box(1.45, 5.25, 0, 0.12, 0.14, 3.05, od);
      m.cone(0, 5.85, 0, 4.2, 1.35, odDark, { seg: 4, ry: Math.PI * 0.25 });
      // Ladder on +Z side
      linkRod(m, [-0.42, 0, 1.68], [-0.36, 4.25, 1.42], 0.04, 0.04, steel, 6);
      linkRod(m, [0.42, 0, 1.68], [0.36, 4.25, 1.42], 0.04, 0.04, steel, 6);
      for (let r = 1; r <= 9; r++) {
        const t = r / 10;
        m.box(0, t * 4.2, 1.68 - t * 0.26, 0.84, 0.05, 0.05, steel);
      }
      break;
    }

    case 'razorwire': {
      // Coiled concertina razor wire along X on stakes
      for (const sx of [-1.6, 0, 1.6]) {
        m.cyl(sx, 0, 0, 0.10, 1.15, steel, { seg: 6 });
      }
      for (let c = -3; c <= 3; c++) {
        m.cyl(c * 0.52, 0.12, 0, 1.05, 0.24, steel, { axis: 'x', seg: 8 });
      }
      break;
    }

    case 'ammocrates': {
      // Stack of olive drab ammo crates on y = 0
      m.box(-0.35, 0, 0.10, 1.25, 0.72, 0.92, od);
      m.box(0.55, 0, -0.18, 1.05, 0.64, 0.85, odDark, { ry: -0.22 });
      m.box(-0.18, 0.72, 0.02, 0.98, 0.58, 0.78, odLight, { ry: 0.15 });
      m.box(-0.35, 0.36, 0.57, 0.55, 0.12, 0.04, gunmetal);
      break;
    }

    case 'fuelcans': {
      // Group of military jerry cans on y = 0
      addJerryCan(m, -0.45, 0, 0.12, 0.22, od);
      addJerryCan(m, 0.18, 0, -0.18, -0.35, od);
      addJerryCan(m, 0.68, 0, 0.28, 0.65, odDark);
      break;
    }

    case 'commandtent': {
      // Large olive military command tent
      m.box(0, 0.0, 0, 5.8, 0.12, 7.6, odDark);
      m.box(0, 0.12, 0, 5.6, 2.25, 7.4, od);
      m.wedge(0, 2.37, 0, 5.75, 1.35, 7.55, odLight);
      for (const px of [-2.82, 2.82]) {
        for (const pz of [-3.6, 0, 3.6]) {
          m.cyl(px, 0, pz, 0.14, 2.45, steel, { seg: 6 });
        }
      }
      // Front entrance flap (+Z)
      m.box(0, 0.12, 3.72, 1.85, 1.95, 0.08, odDark);
      break;
    }

    case 'fieldradio': {
      // Folding table with military field radio, antenna, and map sheet
      for (const lx of [-1.15, 1.15]) {
        for (const lz of [-0.65, 0.65]) {
          m.box(lx, 0, lz, 0.10, 1.15, 0.10, steel);
        }
      }
      m.box(0, 1.15, 0, 2.65, 0.12, 1.55, odDark);
      // Field radio transceiver & whip antenna
      m.box(-0.55, 1.27, -0.15, 0.68, 0.56, 0.48, od);
      m.box(-0.55, 1.56, 0.09, 0.42, 0.18, 0.04, '#58C478', { emi: 0.6 });
      linkRod(m, [-0.32, 1.83, -0.15], [-0.22, 3.35, -0.20], 0.025, 0.012, gunmetal, 5);
      // Spread map sheet on right side of table
      m.box(0.55, 1.27, 0.08, 1.05, 0.03, 0.82, '#E6DEC8', { ry: -0.12 });
      break;
    }

    case 'stretcher': {
      // Military stretcher supported on twin stands
      for (const sz of [-0.95, 0.95]) {
        m.box(0, 0, sz, 1.15, 0.10, 0.14, steel);
        linkRod(m, [-0.45, 0.10, sz], [-0.45, 0.88, sz], 0.05, 0.05, steel, 6);
        linkRod(m, [0.45, 0.10, sz], [0.45, 0.88, sz], 0.05, 0.05, steel, 6);
      }
      m.box(-0.52, 0.90, 0, 0.10, 0.10, 2.85, steel);
      m.box(0.52, 0.90, 0, 0.10, 0.10, 2.85, steel);
      m.box(0, 0.92, 0, 1.02, 0.06, 2.65, od);
      break;
    }

    case 'barricadecz': {
      // Czech hedgehog anti-vehicle obstacle (three intersecting steel beams)
      const pA0 = [-0.95, 0.12, -0.95], pA1 = [0.95, 1.55, 0.95];
      const pB0 = [0.95, 0.12, -0.95], pB1 = [-0.95, 1.55, 0.95];
      const pC0 = [0.0, 0.12, 1.05], pC1 = [0.0, 1.55, -1.05];
      linkRod(m, pA0, pA1, 0.11, 0.11, gunmetal, 6);
      linkRod(m, pB0, pB1, 0.11, 0.11, gunmetal, 6);
      linkRod(m, pC0, pC1, 0.11, 0.11, gunmetal, 6);
      // Foot pads grounded near y = 0
      for (const pt of [pA0, pB0, pC0]) {
        m.box(pt[0], 0, pt[2], 0.34, 0.14, 0.34, steel);
      }
      break;
    }

    case 'searchlight': {
      // Portable military searchlight on a 3-leg tripod
      const hub = [0, 2.15, 0];
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.4;
        const foot = [Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15];
        linkRod(m, foot, hub, 0.045, 0.055, steel, 6);
      }
      m.box(0, 2.12, 0, 0.45, 0.24, 0.45, odDark);
      m.cyl(0, 2.55, 0, 0.95, 1.15, od, { axis: 'z', rx: 0.12, seg: 10 });
      m.cyl(0, 2.61, 0.58, 0.92, 0.08, '#FFF5CC', { axis: 'z', rx: 0.12, seg: 10, emi: 1.7 });
      break;
    }

    case 'flagpole': {
      // Flagpole with a torn flag near top
      m.cyl(0, 0, 0, 0.72, 0.28, concrete, { seg: 8 });
      m.cyl(0, 0.28, 0, 0.18, 9.2, steel, { top: 0.65, seg: 8 });
      m.sph(0, 9.52, 0, 0.24, 0.24, 0.24, '#D8B24C', { tiny: true, emi: 0.4 });
      // Torn flag extending along +X with notched/tattered tail
      m.box(0.95, 8.25, 0, 1.75, 1.05, 0.04, od, { rz: -0.06, emi: 0.15 });
      m.box(1.92, 8.48, 0, 0.45, 0.38, 0.04, odDark, { rz: -0.14 });
      m.box(1.88, 7.98, 0, 0.38, 0.34, 0.04, odDark, { rz: 0.08 });
      break;
    }

    default: {
      m.box(0, 0, 0, 1, 1, 1, od);
      break;
    }
  }

  return m;
}