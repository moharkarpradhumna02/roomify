import * as THREE from 'three';
import { FloorMaterialId, FurnitureItem, WallMaterialId } from '../../types/roomify';
import { FLOOR_MATERIALS, WALL_MATERIALS } from '../../data/catalog';

// --- Procedural PBR Textures for Realistic Materials ---

function createWoodGrainTexture(baseHex = '#B4885B', darkHex = '#8A623B'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 140; i++) {
    ctx.strokeStyle = i % 2 === 0 ? darkHex : 'rgba(255,245,230,0.16)';
    ctx.globalAlpha = 0.12 + (i % 5) * 0.03;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    const y = (i * 512) / 140;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + ((i % 7) - 3) * 3, 340, y - ((i % 5) - 2) * 3, 512, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFabricTexture(baseHex = '#4E5B56'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle bouclé / linen weave
  for (let y = 0; y < 256; y += 4) {
    for (let x = 0; x < 256; x += 4) {
      ctx.fillStyle = (x + y) % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeveledBoxGeo(w: number, h: number, d: number, r = 0.04): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  shape.moveTo(-hw, -hd - r);
  shape.lineTo(hw, -hd - r);
  shape.quadraticCurveTo(hw + r, -hd - r, hw + r, -hd);
  shape.lineTo(hw + r, hd);
  shape.quadraticCurveTo(hw + r, hd + r, hw, hd + r);
  shape.lineTo(-hw, hd + r);
  shape.quadraticCurveTo(-hw - r, hd + r, -hw - r, hd);
  shape.lineTo(-hw - r, -hd);
  shape.quadraticCurveTo(-hw - r, -hd - r, -hw, -hd - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - r * 2),
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

export function createFloorTexture(materialId: FloorMaterialId): THREE.CanvasTexture {
  const swatch = FLOOR_MATERIALS.find((m) => m.id === materialId) || FLOOR_MATERIALS[0];
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = swatch.color;
  ctx.fillRect(0, 0, 512, 512);

  if (swatch.pattern === 'herringbone') {
    const w = 64;
    const h = 24;
    for (let y = -64; y < 576; y += 32) {
      for (let x = -64; x < 576; x += 64) {
        const shade = (x + y) % 128 === 0 ? 0.06 : -0.04;
        ctx.fillStyle = shade > 0 ? 'rgba(255,245,230,0.12)' : 'rgba(60,35,15,0.10)';
        ctx.fillRect(x, y, w - 2, h - 2);
        ctx.strokeStyle = 'rgba(70,45,20,0.22)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, y, w - 2, h - 2);
      }
    }
  } else if (swatch.pattern === 'terrazzo') {
    const chips = ['#8E735B', '#C7B8A5', '#5C6F68', '#E9E2D8', '#A86D56'];
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = chips[i % chips.length];
      ctx.beginPath();
      ctx.arc((i * 73) % 512, (i * 137) % 512, 3 + (i % 7), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (swatch.pattern === 'marble') {
    ctx.strokeStyle = 'rgba(165,160,152,0.38)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 80);
      ctx.bezierCurveTo(160, i * 80 + 35, 340, i * 80 - 25, 512, i * 80 + 18);
      ctx.stroke();
    }
  } else if (swatch.pattern === 'stone') {
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect((i * 53) % 512, (i * 97) % 512, 8, 8);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWallTexture(materialId: WallMaterialId): THREE.CanvasTexture {
  const swatch = WALL_MATERIALS.find((m) => m.id === materialId) || WALL_MATERIALS[0];
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = swatch.color;
  ctx.fillRect(0, 0, 512, 512);

  if (swatch.pattern === 'fluted') {
    for (let x = 0; x < 512; x += 16) {
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, 0, 6, 512);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(x + 6, 0, 4, 512);
    }
  } else if (swatch.pattern === 'stone') {
    for (let i = 0; i < 320; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect((i * 61) % 512, (i * 113) % 512, 12, 10);
    }
  }

  // Architectural wainscoting on lower 28%
  ctx.fillStyle = swatch.accentColor;
  ctx.globalAlpha = materialId === 'alabaster' ? 0.92 : 0.28;
  ctx.fillRect(0, 375, 512, 137);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, 372, 512, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildFurnitureMesh(item: FurnitureItem, roomHeightUnits: number): THREE.Group {
  const group = new THREE.Group();
  group.userData = { furnitureId: item.id, type: item.type };

  const enableShadows = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  };

  const oakTex = createWoodGrainTexture('#B88F64', '#8A633C');
  const walnutTex = createWoodGrainTexture('#6E4C32', '#472E1B');
  const oakMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.45, metalness: 0.05 });
  const walnutMat = new THREE.MeshStandardMaterial({ map: walnutTex, roughness: 0.4, metalness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#D4AF6A', roughness: 0.25, metalness: 0.85 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#24282C', roughness: 0.35, metalness: 0.55 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#EAE7E0', roughness: 0.32, metalness: 0.05 });

  switch (item.type) {
    case 'sofa': {
      const fabTex = createFabricTexture(item.color || '#4E5B56');
      const fabric = new THREE.MeshStandardMaterial({ map: fabTex, roughness: 0.92, metalness: 0.02 });
      const plinth = new THREE.Mesh(createBeveledBoxGeo(1.86, 0.1, 0.84, 0.02), walnutMat);
      plinth.position.y = 0.13;

      // Two plush beveled seat cushions
      const seatL = new THREE.Mesh(createBeveledBoxGeo(0.84, 0.18, 0.74, 0.045), fabric);
      seatL.position.set(-0.43, 0.26, 0.03);
      const seatR = new THREE.Mesh(createBeveledBoxGeo(0.84, 0.18, 0.74, 0.045), fabric);
      seatR.position.set(0.43, 0.26, 0.03);

      // Sculpted wrap-around backrest & sloped armrests
      const backFrame = new THREE.Mesh(createBeveledBoxGeo(1.86, 0.48, 0.16, 0.04), fabric);
      backFrame.position.set(0, 0.42, -0.34);
      const backCushL = new THREE.Mesh(createBeveledBoxGeo(0.82, 0.34, 0.16, 0.045), fabric);
      backCushL.position.set(-0.43, 0.48, -0.2);
      backCushL.rotation.x = -0.14;
      const backCushR = backCushL.clone();
      backCushR.position.x = 0.43;

      const armL = new THREE.Mesh(createBeveledBoxGeo(0.16, 0.4, 0.82, 0.04), fabric);
      armL.position.set(-0.85, 0.36, 0);
      const armR = armL.clone();
      armR.position.x = 0.85;

      // Throw pillows
      const pillowMat1 = new THREE.MeshStandardMaterial({ map: createFabricTexture('#D9E5DF'), roughness: 0.9 });
      const pillowMat2 = new THREE.MeshStandardMaterial({ map: createFabricTexture('#C9A882'), roughness: 0.9 });
      const p1 = new THREE.Mesh(createBeveledBoxGeo(0.3, 0.26, 0.1, 0.03), pillowMat1);
      p1.position.set(-0.6, 0.48, -0.08);
      p1.rotation.set(-0.2, 0.35, 0.12);
      const p2 = new THREE.Mesh(createBeveledBoxGeo(0.28, 0.24, 0.1, 0.03), pillowMat2);
      p2.position.set(0.58, 0.47, -0.08);
      p2.rotation.set(-0.2, -0.3, -0.1);

      // Tapered walnut + brass-ferrule legs
      const legGeo = new THREE.CylinderGeometry(0.024, 0.014, 0.1, 12);
      [[-0.82, -0.33], [0.82, -0.33], [-0.82, 0.33], [0.82, 0.33]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, walnutMat);
        leg.position.set(lx, 0.05, lz);
        group.add(leg);
      });

      group.add(plinth, seatL, seatR, backFrame, backCushL, backCushR, armL, armR, p1, p2);
      break;
    }

    case 'armchair': {
      const fabTex = createFabricTexture(item.color || '#C97B49');
      const fabric = new THREE.MeshStandardMaterial({ map: fabTex, roughness: 0.92 });
      const seat = new THREE.Mesh(createBeveledBoxGeo(0.68, 0.18, 0.66, 0.05), fabric);
      seat.position.set(0, 0.27, 0.02);

      // Curved barrel backrest
      const barrelGeo = new THREE.CylinderGeometry(0.38, 0.36, 0.42, 24, 1, false, Math.PI * 0.65, Math.PI * 1.7);
      const barrel = new THREE.Mesh(barrelGeo, fabric);
      barrel.position.set(0, 0.44, -0.02);

      const legGeo = new THREE.CylinderGeometry(0.022, 0.013, 0.18, 10);
      [[-0.25, -0.24], [0.25, -0.24], [-0.25, 0.24], [0.25, 0.24]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, walnutMat);
        leg.position.set(lx, 0.09, lz);
        group.add(leg);
      });
      group.add(seat, barrel);
      break;
    }

    case 'coffee-table': {
      const travertineMat = new THREE.MeshStandardMaterial({
        color: item.color || '#EFEBE3',
        roughness: 0.38,
        metalness: 0.04,
      });
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.48, 0.045, 36), travertineMat);
      top.scale.set(1.25, 1, 0.85);
      top.position.y = 0.33;

      // Sculptural fluted pillar base
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.31, 20), oakMat);
      pillar.position.set(-0.22, 0.155, 0);
      const pillar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.31, 20), oakMat);
      pillar2.position.set(0.24, 0.155, 0.05);

      // Styled tabletop decor: art book + ceramic vase
      const book = new THREE.Mesh(
        createBeveledBoxGeo(0.24, 0.028, 0.18, 0.005),
        new THREE.MeshStandardMaterial({ color: '#2B423A', roughness: 0.7 })
      );
      book.position.set(-0.15, 0.365, 0.04);
      book.rotation.y = 0.25;

      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.14, 16), ceramicMat);
      vase.position.set(0.16, 0.42, -0.04);

      group.add(top, pillar, pillar2, book, vase);
      break;
    }

    case 'bed': {
      const linenMat = new THREE.MeshStandardMaterial({ map: createFabricTexture('#F4F2EC'), roughness: 0.92 });
      const duvetMat = new THREE.MeshStandardMaterial({ map: createFabricTexture('#CFE8DC'), roughness: 0.9 });
      const headMat = new THREE.MeshStandardMaterial({ map: createFabricTexture('#4A5550'), roughness: 0.9 });

      const frame = new THREE.Mesh(createBeveledBoxGeo(1.72, 0.22, 2.12, 0.025), walnutMat);
      frame.position.y = 0.16;

      // Channel-tufted headboard
      for (let i = -3; i <= 3; i++) {
        const panel = new THREE.Mesh(createBeveledBoxGeo(0.23, 0.86, 0.11, 0.03), headMat);
        panel.position.set(i * 0.235, 0.48, -0.99);
        group.add(panel);
      }

      const mattress = new THREE.Mesh(createBeveledBoxGeo(1.56, 0.22, 1.92, 0.04), linenMat);
      mattress.position.set(0, 0.32, 0.03);

      const duvet = new THREE.Mesh(createBeveledBoxGeo(1.6, 0.14, 1.32, 0.05), duvetMat);
      duvet.position.set(0, 0.4, 0.34);

      // 4 layered pillows
      const pillowMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.88 });
      [-0.38, 0.38].forEach((px) => {
        const euro = new THREE.Mesh(createBeveledBoxGeo(0.56, 0.32, 0.11, 0.035), headMat);
        euro.position.set(px, 0.56, -0.82);
        euro.rotation.x = -0.18;
        const sleepP = new THREE.Mesh(createBeveledBoxGeo(0.54, 0.12, 0.32, 0.04), pillowMat);
        sleepP.position.set(px, 0.46, -0.64);
        group.add(euro, sleepP);
      });

      group.add(frame, mattress, duvet);
      break;
    }

    case 'plant': {
      // Ribbed ceramic planter
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.34, 24), ceramicMat);
      pot.position.y = 0.17;
      const soil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.175, 0.175, 0.03, 18),
        new THREE.MeshStandardMaterial({ color: '#3E2F23', roughness: 0.95 })
      );
      soil.position.y = 0.33;

      // Multi-branching trunk + organic leaf clusters
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.52, 8), walnutMat);
      trunk.position.y = 0.56;
      const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, 0.32, 8), walnutMat);
      branch1.position.set(-0.09, 0.72, 0.05);
      branch1.rotation.z = 0.5;
      const branch2 = branch1.clone();
      branch2.position.set(0.09, 0.68, -0.05);
      branch2.rotation.z = -0.45;

      const leafMat = new THREE.MeshStandardMaterial({ color: '#457653', roughness: 0.62, side: THREE.DoubleSide });
      const leafMatLight = new THREE.MeshStandardMaterial({ color: '#5C8D67', roughness: 0.6, side: THREE.DoubleSide });

      const leafPositions = [
        [0, 0.95, 0, 0.35],
        [-0.18, 0.84, 0.1, 0.8],
        [0.18, 0.8, -0.08, -0.7],
        [0.06, 0.9, 0.16, 0.4],
        [-0.08, 0.75, -0.15, -0.5],
        [0.12, 0.98, 0.05, -0.3],
      ];
      leafPositions.forEach(([lx, ly, lz, rot], idx) => {
        const leafGeo = new THREE.SphereGeometry(0.11, 10, 8);
        leafGeo.scale(1.2, 0.28, 0.7);
        const leaf = new THREE.Mesh(leafGeo, idx % 2 === 0 ? leafMat : leafMatLight);
        leaf.position.set(lx, ly, lz);
        leaf.rotation.set(0.3, rot, rot * 0.5);
        group.add(leaf);
      });

      group.add(pot, soil, trunk, branch1, branch2);
      break;
    }

    case 'pendant-light': {
      const cordH = Math.max(0.6, roomHeightUnits - 1.55);
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 16), brassMat);
      canopy.position.y = roomHeightUnits - 0.02;
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, cordH, 8), darkMetalMat);
      cord.position.y = 1.55 + cordH / 2;
      const brassCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.06, 16), brassMat);
      brassCap.position.y = 1.58;
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.2, 28, 1, true), darkMetalMat);
      shade.material.side = THREE.DoubleSide;
      shade.position.y = 1.48;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 14, 14),
        new THREE.MeshStandardMaterial({ color: '#FFF5DC', emissive: '#FFE099', emissiveIntensity: 1.8 })
      );
      bulb.position.y = 1.41;
      group.add(canopy, cord, brassCap, shade, bulb);
      break;
    }

    case 'window': {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.48, 0.08), darkMetalMat);
      frame.position.y = 1.25;
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(1.48, 1.36),
        new THREE.MeshStandardMaterial({
          color: '#FFFDF7',
          emissive: '#FFF5DA',
          emissiveIntensity: 0.75,
          roughness: 0.08,
        })
      );
      glass.position.set(0, 1.25, 0.044);

      // Mullion grid bars
      [-0.37, 0.37].forEach((mx) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.38, 0.09), darkMetalMat);
        bar.position.set(mx, 1.25, 0.01);
        group.add(bar);
      });
      [0.95, 1.55].forEach((my) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.025, 0.09), darkMetalMat);
        bar.position.set(0, my, 0.01);
        group.add(bar);
      });

      const valance = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.07, 0.14), oakMat);
      valance.position.set(0, 2.02, 0.04);
      const curtainMat = new THREE.MeshStandardMaterial({ map: createFabricTexture('#395248'), roughness: 0.92 });
      const curL = new THREE.Mesh(createBeveledBoxGeo(0.24, 1.92, 0.09, 0.02), curtainMat);
      curL.position.set(-0.8, 1.03, 0.05);
      const curR = curL.clone();
      curR.position.x = 0.8;
      group.add(frame, glass, valance, curL, curR);
      break;
    }

    case 'desk': {
      const top = new THREE.Mesh(createBeveledBoxGeo(1.45, 0.05, 0.7, 0.015), oakMat);
      top.position.y = 0.73;
      const legGeo = new THREE.BoxGeometry(0.04, 0.71, 0.62);
      const legL = new THREE.Mesh(legGeo, darkMetalMat);
      legL.position.set(-0.64, 0.355, 0);
      const legR = legL.clone();
      legR.position.x = 0.64;

      // Studio display + stand
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.04), brassMat);
      stand.position.set(0, 0.81, -0.2);
      const monitor = new THREE.Mesh(createBeveledBoxGeo(0.62, 0.36, 0.025, 0.008), darkMetalMat);
      monitor.position.set(0, 1.02, -0.2);
      const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.32),
        new THREE.MeshStandardMaterial({ color: '#E2F6ED', emissive: '#98D8BE', emissiveIntensity: 0.25 })
      );
      screen.position.set(0, 1.02, -0.185);
      group.add(top, legL, legR, stand, monitor, screen);
      break;
    }

    case 'bookshelf': {
      const body = new THREE.Mesh(createBeveledBoxGeo(1.42, 0.68, 0.44, 0.02), walnutMat);
      body.position.y = 0.48;
      const legGeo = new THREE.CylinderGeometry(0.02, 0.014, 0.14, 10);
      [[-0.6, -0.15], [0.6, -0.15], [-0.6, 0.15], [0.6, 0.15]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(legGeo, brassMat);
        leg.position.set(lx, 0.07, lz);
        group.add(leg);
      });
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.18, 16), ceramicMat);
      vase.position.set(-0.35, 0.91, 0);
      group.add(body, vase);
      break;
    }

    case 'rug': {
      const rugMat = new THREE.MeshStandardMaterial({
        map: createFabricTexture(item.color || '#D6C7B2'),
        roughness: 0.96,
      });
      const rug = new THREE.Mesh(createBeveledBoxGeo(2.35, 0.022, 1.7, 0.01), rugMat);
      rug.position.y = 0.011;
      group.add(rug);
      break;
    }
  }

  enableShadows(group);
  group.position.set(item.posX, item.posY, item.posZ);
  group.rotation.y = item.rotY;
  group.scale.setScalar(item.scale || 1);
  return group;
}
