import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface SceneMaterials {
  champagneGold: THREE.MeshPhysicalMaterial;
  brushedBrass: THREE.MeshStandardMaterial;
  ivoryBlossom: THREE.MeshStandardMaterial;
  blushBlossom: THREE.MeshStandardMaterial;
  darkFoliage: THREE.MeshStandardMaterial;
  royalVelvet: THREE.MeshPhysicalMaterial;
  silkCushion: THREE.MeshStandardMaterial;
  darkMarble: THREE.MeshStandardMaterial;
  whiteMarble: THREE.MeshStandardMaterial;
  lanternGlass: THREE.MeshPhysicalMaterial;
  warmFilament: THREE.MeshBasicMaterial;
  haloGlow: THREE.MeshBasicMaterial;
  flutedWall: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  khussaGold: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

export function createSceneMaterials(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): SceneMaterials {
  const champagneGold = new THREE.MeshPhysicalMaterial({
    color: 0xd8b472,
    metalness: 0.88,
    roughness: 0.25,
    clearcoat: 0.5,
    clearcoatRoughness: 0.24,
  });

  const brushedBrass = new THREE.MeshStandardMaterial({
    color: 0xb68c4d,
    metalness: 0.82,
    roughness: 0.34,
  });

  const ivoryBlossom = new THREE.MeshStandardMaterial({
    color: 0xf8f0e4,
    roughness: 0.68,
    metalness: 0.02,
    emissive: 0x261f18,
    emissiveIntensity: 0.1,
  });

  const blushBlossom = new THREE.MeshStandardMaterial({
    color: 0xead2c8,
    roughness: 0.7,
    metalness: 0.02,
    emissive: 0x281b18,
    emissiveIntensity: 0.08,
  });

  const darkFoliage = new THREE.MeshStandardMaterial({
    color: 0x56111f,
    roughness: 0.76,
    metalness: 0.04,
  });

  const royalVelvet = new THREE.MeshPhysicalMaterial({
    color: 0x4a0e1a,
    roughness: 0.84,
    metalness: 0.04,
    sheen: 0.85,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0x9fb89f),
  });

  const silkCushion = new THREE.MeshStandardMaterial({
    color: 0xebe0cf,
    roughness: 0.58,
    metalness: 0.08,
  });

  const darkMarble = new THREE.MeshStandardMaterial({
    map: textures.marbleMap,
    roughness: 0.28,
    metalness: 0.12,
  });

  const whiteMarble = new THREE.MeshStandardMaterial({
    color: 0xe4dcd0,
    roughness: 0.32,
    metalness: 0.06,
  });

  const lanternGlass = new THREE.MeshPhysicalMaterial({
    color: 0xfff2dc,
    roughness: 0.12,
    metalness: 0.04,
    transmission: isSoftwareGl ? 0 : 0.68,
    transparent: true,
    opacity: isSoftwareGl ? 0.36 : 0.9,
    ior: 1.5,
    thickness: 0.4,
    depthWrite: false,
  });

  const warmFilament = new THREE.MeshBasicMaterial({
    color: 0xfbe0aa,
  });

  const haloGlow = new THREE.MeshBasicMaterial({
    color: 0xecd3a8,
    transparent: true,
    opacity: 0.2,
  });

  const flutedWall = new THREE.MeshStandardMaterial({
    map: textures.flutedWallMap,
    normalMap: textures.flutedNormalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.54,
    metalness: 0.18,
    emissive: 0x260a0e,
    emissiveIntensity: 0.14,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });

  const khussaGold = new THREE.MeshPhysicalMaterial({
    color: 0xe6be6e,
    metalness: 0.82,
    roughness: 0.24,
    clearcoat: 0.8,
    clearcoatRoughness: 0.14,
    emissive: 0x3b2609,
    emissiveIntensity: 0.22,
  });

  const allMaterials: THREE.Material[] = [
    champagneGold,
    brushedBrass,
    ivoryBlossom,
    blushBlossom,
    darkFoliage,
    royalVelvet,
    silkCushion,
    darkMarble,
    whiteMarble,
    lanternGlass,
    warmFilament,
    haloGlow,
    flutedWall,
    contactShadow,
    khussaGold,
  ];

  return {
    champagneGold,
    brushedBrass,
    ivoryBlossom,
    blushBlossom,
    darkFoliage,
    royalVelvet,
    silkCushion,
    darkMarble,
    whiteMarble,
    lanternGlass,
    warmFilament,
    haloGlow,
    flutedWall,
    contactShadow,
    khussaGold,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}

/**
 * Composite 7-part architectural brass & crystal aisle lantern (bottom-center pivot).
 */
export function createLanternGroup(mats: SceneMaterials, scale = 1): THREE.Group {
  const group = new THREE.Group();

  // 1. Stepped octagonal plinth base
  const baseGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.08, 8);
  const base = new THREE.Mesh(baseGeo, mats.brushedBrass);
  base.position.y = 0.04;
  group.add(base);

  // 2. Inner candle pedestal & glowing filament core
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 12), mats.silkCushion);
  candle.position.y = 0.19;
  group.add(candle);

  const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 1), mats.warmFilament);
  flame.scale.set(0.8, 1.5, 0.8);
  flame.position.y = 0.36;
  group.add(flame);

  // 3. Glass enclosure
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.44, 8), mats.lanternGlass);
  glass.position.y = 0.31;
  glass.renderOrder = 2;
  group.add(glass);

  // 4. Four corner brass posts
  const postGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.46, 6);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const post = new THREE.Mesh(postGeo, mats.champagneGold);
    post.position.set(Math.cos(angle) * 0.19, 0.31, Math.sin(angle) * 0.19);
    group.add(post);
  }

  // 5. Tiered pagoda roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 8), mats.brushedBrass);
  roof.position.y = 0.62;
  group.add(roof);

  // 6. Finial ring
  const finial = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 8, 16), mats.champagneGold);
  finial.position.y = 0.74;
  group.add(finial);

  // 7. Contact shadow plane
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Composite pedestal floral urn with fluted stand and sculpted blossom cluster.
 */
export function createFloralUrnGroup(mats: SceneMaterials, scale = 1): THREE.Group {
  const group = new THREE.Group();

  // Pedestal base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.55), mats.whiteMarble);
  plinth.position.y = 0.05;
  group.add(plinth);

  // Fluted column stand
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.95, 16), mats.whiteMarble);
  col.position.y = 0.57;
  group.add(col);

  // Brass urn bowl via LatheGeometry
  const lathePts = [
    new THREE.Vector2(0.0, 0),
    new THREE.Vector2(0.2, 0),
    new THREE.Vector2(0.14, 0.08),
    new THREE.Vector2(0.32, 0.24),
    new THREE.Vector2(0.36, 0.34),
    new THREE.Vector2(0.32, 0.35),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 18), mats.champagneGold);
  bowl.position.y = 1.04;
  group.add(bowl);

  // Foliage base sphere
  const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), mats.darkFoliage);
  foliage.position.y = 1.44;
  foliage.scale.set(1.15, 0.72, 1.15);
  group.add(foliage);

  // Sculpted blossom bouquet (9 clustered blossoms)
  const petalGeo = new THREE.IcosahedronGeometry(0.14, 1);
  for (let i = 0; i < 11; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / 18);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 0.34;
    const bloom = new THREE.Mesh(
      petalGeo,
      i % 3 === 0 ? mats.blushBlossom : mats.ivoryBlossom,
    );
    bloom.position.set(
      Math.sin(phi) * Math.cos(theta) * r,
      1.44 + Math.cos(phi) * r * 0.72,
      Math.sin(phi) * Math.sin(theta) * r,
    );
    bloom.scale.setScalar(0.85 + (i % 4) * 0.14);
    group.add(bloom);
  }

  // Contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Signature Circular Floral Moon-Gate Arch at z = 0 (matching the video hero centerpiece),
 * complete with instanced blossoms, glowing inner ring, and animated crescent chandelier.
 */
export function createMoonGateArch(mats: SceneMaterials): {
  group: THREE.Group;
  crescentGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const radius = 3.85;
  const centerY = 4.2;

  // 1. Stepped marble base pedestals on left & right feet of the arch
  [-3.85, 3.85].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 0.45, 16), mats.whiteMarble);
    foot.position.set(x, 0.225, 0);
    group.add(foot);
  });

  // 2. Main gilded structural ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.14, 16, 72),
    mats.champagneGold,
  );
  ring.position.set(0, centerY, 0);
  group.add(ring);

  // 3. Inner luminous halo ring (blooms gently)
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius - 0.18, 0.035, 10, 72),
    mats.haloGlow,
  );
  haloRing.position.set(0, centerY, 0.06);
  group.add(haloRing);

  // 4. Instanced lush floral wreath around the entire circle (150 blossoms)
  const blossomCount = 160;
  const blossomGeo = new THREE.IcosahedronGeometry(0.24, 1);
  const blossomMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.66,
    metalness: 0.02,
    emissive: 0x241c14,
    emissiveIntensity: 0.12,
  });
  const blossoms = new THREE.InstancedMesh(blossomGeo, blossomMat, blossomCount);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();

  for (let i = 0; i < blossomCount; i++) {
    const angle = (i / blossomCount) * Math.PI * 2;
    const radialJitter = (Math.sin(i * 13.7) * 0.5) * 0.34;
    const zJitter = Math.cos(i * 7.3) * 0.24;
    const r = radius + radialJitter;

    dummy.position.set(
      Math.cos(angle) * r,
      centerY + Math.sin(angle) * r,
      zJitter,
    );
    dummy.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    const s = 0.75 + ((i * 19) % 10) * 0.065;
    dummy.scale.set(s, s * 0.85, s);
    dummy.updateMatrix();
    blossoms.setMatrixAt(i, dummy.matrix);

    if (i % 5 === 0) tint.setHex(0xeed7ce);
    else if (i % 3 === 0) tint.setHex(0xfbf2e4);
    else tint.setHex(0xf6efe6);
    blossoms.setColorAt(i, tint);
  }
  blossoms.instanceMatrix.needsUpdate = true;
  if (blossoms.instanceColor) blossoms.instanceColor.needsUpdate = true;
  blossoms.computeBoundingSphere();
  group.add(blossoms);

  // 5. Instanced dark foliage leaves behind blossoms (80 leaves)
  const leafCount = 80;
  const leafGeo = new THREE.OctahedronGeometry(0.22, 0);
  const leaves = new THREE.InstancedMesh(leafGeo, mats.darkFoliage, leafCount);
  for (let i = 0; i < leafCount; i++) {
    const angle = (i / leafCount) * Math.PI * 2 + 0.04;
    const r = radius + (i % 2 === 0 ? 0.24 : -0.2);
    dummy.position.set(Math.cos(angle) * r, centerY + Math.sin(angle) * r, -0.18);
    dummy.rotation.set(0.3, angle, angle * 0.5);
    dummy.scale.set(1.3, 0.55, 0.4);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  leaves.instanceMatrix.needsUpdate = true;
  leaves.computeBoundingSphere();
  group.add(leaves);

  // 6. Hanging Golden Crescent Moon & Star-Lantern Chandelier inside apex
  const crescentGroup = new THREE.Group();
  crescentGroup.position.set(0, centerY + radius - 0.15, 0.1);

  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 1.35, 8),
    mats.champagneGold,
  );
  chain.position.y = -0.68;
  crescentGroup.add(chain);

  // Crescent shape via ExtrudeGeometry
  const crescentShape = new THREE.Shape();
  crescentShape.absarc(0, 0, 0.42, -Math.PI * 0.72, Math.PI * 0.72, false);
  crescentShape.absarc(0.16, 0, 0.34, Math.PI * 0.65, -Math.PI * 0.65, true);
  const crescentGeo = new THREE.ExtrudeGeometry(crescentShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  crescentGeo.center();
  const crescentMesh = new THREE.Mesh(crescentGeo, mats.champagneGold);
  crescentMesh.rotation.z = -Math.PI * 0.15;
  crescentMesh.position.y = -1.55;
  crescentGroup.add(crescentMesh);

  // Glowing star pendant suspended inside the crescent
  const starPendant = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.warmFilament);
  starPendant.position.set(0.08, -1.55, 0);
  crescentGroup.add(starPendant);

  group.add(crescentGroup);

  return { group, crescentGroup };
}

/**
 * Interactive 3D Royal Bridal Stage for Chapter 3 (Joota Chupai!) at z = -26.
 * Built with composite 3D sofa, cushions, side urns, and hidden Golden Khussa Shoes.
 */
export interface RoyalStageHandles {
  group: THREE.Group;
  shoesGroup: THREE.Group;
  clickableTargets: THREE.Object3D[];
}

export function createRoyalStageGroup(mats: SceneMaterials): RoyalStageHandles {
  const group = new THREE.Group();
  const clickableTargets: THREE.Object3D[] = [];

  // 1. Two-step raised dark marble & gold dais
  const lowerStep = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 6.2), mats.darkMarble);
  lowerStep.position.y = 0.14;
  lowerStep.receiveShadow = true;
  group.add(lowerStep);

  const lowerTrim = new THREE.Mesh(new THREE.BoxGeometry(10.88, 0.04, 6.28), mats.champagneGold);
  lowerTrim.position.y = 0.27;
  group.add(lowerTrim);

  const upperStep = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.32, 4.6), mats.darkMarble);
  upperStep.position.set(0, 0.44, -0.2);
  upperStep.receiveShadow = true;
  group.add(upperStep);

  const upperTrim = new THREE.Mesh(new THREE.BoxGeometry(8.68, 0.04, 4.68), mats.champagneGold);
  upperTrim.position.set(0, 0.59, -0.2);
  group.add(upperTrim);

  // 2. Curved fluted backdrop arch panels behind sofa
  const backScreen = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.4, 4.8, 28, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    mats.flutedWall,
  );
  backScreen.material.side = THREE.DoubleSide;
  backScreen.position.set(0, 2.8, 2.2);
  group.add(backScreen);

  // 3. Composite Royal Velvet & Gold Sofa/Divan (grounded on upper dais y = 0.60)
  const sofa = new THREE.Group();
  sofa.position.set(0, 0.6, -0.35);

  // Gilded base frame & 4 turned legs
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.45), mats.champagneGold);
  sofaBase.position.y = 0.22;
  sofa.add(sofaBase);

  [
    [-1.75, -0.58],
    [1.75, -0.58],
    [-1.75, 0.58],
    [1.75, 0.58],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.035, 0.16, 10), mats.champagneGold);
    leg.position.set(lx, 0.08, lz);
    sofa.add(leg);
  });

  // Plush velvet seat cushion
  const seat = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.26, 1.32), mats.royalVelvet);
  seat.position.set(0, 0.44, 0.04);
  seat.userData = { jootaSpot: 'sofa-seat', label: 'Velvet Seat' };
  sofa.add(seat);
  clickableTargets.push(seat);

  // Curved gilded & velvet backrest
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.25, 0.26), mats.royalVelvet);
  backrest.position.set(0, 1.05, -0.56);
  backrest.userData = { jootaSpot: 'backrest', label: 'Royal Backrest' };
  sofa.add(backrest);
  clickableTargets.push(backrest);

  const crestArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.07, 10, 28, Math.PI),
    mats.champagneGold,
  );
  crestArch.position.set(0, 1.66, -0.56);
  sofa.add(crestArch);

  // Scrolled armrests (left & right)
  [-1.82, 1.82].forEach((ax, idx) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.28, 16), mats.royalVelvet);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(ax, 0.68, 0);
    arm.userData = { jootaSpot: idx === 0 ? 'left-arm' : 'right-arm', label: idx === 0 ? 'Left Armrest' : 'Right Armrest' };
    sofa.add(arm);
    clickableTargets.push(arm);
  });

  // 4. Bolster pillows & embroidered throw cushions (interactive targets!)
  [-1.35, 1.35].forEach((bx, idx) => {
    const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.95, 14), mats.silkCushion);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.set(bx, 0.68, 0.02);
    bolster.userData = {
      jootaSpot: idx === 0 ? 'left-bolster' : 'right-bolster',
      label: idx === 0 ? 'Left Silk Bolster' : 'Right Silk Bolster',
    };
    sofa.add(bolster);
    clickableTargets.push(bolster);
  });

  [-0.7, 0.7].forEach((cx, idx) => {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.48, 0.18), mats.silkCushion);
    cushion.position.set(cx, 0.78, -0.32);
    cushion.rotation.x = -0.18;
    cushion.rotation.z = idx === 0 ? 0.12 : -0.12;
    cushion.userData = {
      jootaSpot: idx === 0 ? 'left-cushion' : 'right-cushion',
      label: idx === 0 ? 'Left Embroidered Cushion' : 'Right Embroidered Cushion',
    };
    sofa.add(cushion);
    clickableTargets.push(cushion);
  });

  group.add(sofa);

  // 5. Twin side floral urns & lanterns flanking the sofa on the dais
  [-3.1, 3.1].forEach((ux, idx) => {
    const urn = createFloralUrnGroup(mats, 0.85);
    urn.position.set(ux, 0.6, -0.2);
    urn.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.userData = {
          jootaSpot: idx === 0 ? 'left-urn' : 'right-urn',
          label: idx === 0 ? 'Left Floral Urn' : 'Right Floral Urn',
        };
        clickableTargets.push(c);
      }
    });
    group.add(urn);

    const lantern = createLanternGroup(mats, 0.92);
    lantern.position.set(ux * 1.15, 0.28, 1.9);
    group.add(lantern);
  });

  // 6. THE HIDDEN 3D GOLDEN KHUSSA SHOES (tucked behind right-side sofa skirt / bolster edge!)
  const shoesGroup = new THREE.Group();
  // Tucked on the stage floor beside the right bolster/armrest, peeking playfully
  shoesGroup.position.set(1.62, 0.62, 0.72);
  shoesGroup.rotation.y = -0.45;

  const buildKhussa = (offsetX: number, rotY: number) => {
    const shoe = new THREE.Group();
    // Sculpted upturned Khussa body
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 12), mats.khussaGold);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(1, 1, 0.45);
    sole.position.y = 0.05;
    shoe.add(sole);

    // Curled traditional khussa tip
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 10), mats.khussaGold);
    tip.position.set(0, 0.14, 0.22);
    tip.rotation.x = -0.55;
    shoe.add(tip);

    // Velvet inner lining
    const lining = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.2), mats.royalVelvet);
    lining.position.set(0, 0.09, -0.04);
    shoe.add(lining);

    shoe.position.x = offsetX;
    shoe.rotation.y = rotY;
    return shoe;
  };

  const leftShoe = buildKhussa(-0.14, 0.12);
  const rightShoe = buildKhussa(0.14, -0.1);
  shoesGroup.add(leftShoe, rightShoe);

  // Invisible slightly generous hit proxy around the shoes so clicking on mobile/desktop feels crisp
  const shoeHitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.55, 0.85),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  shoeHitBox.position.y = 0.2;
  shoeHitBox.userData = { jootaSpot: 'shoes', label: "Huzaifa's Golden Khussa Shoes" };
  shoesGroup.add(shoeHitBox);
  shoesGroup.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.userData = { jootaSpot: 'shoes', label: "Huzaifa's Golden Khussa Shoes" };
      clickableTargets.push(c);
    }
  });

  group.add(shoesGroup);

  return { group, shoesGroup, clickableTargets };
}

/**
 * Chapter 4: Celestial Sundial Pavilion at z = -46 (Save the Evening).
 */
export function createCelestialPavilion(mats: SceneMaterials): {
  group: THREE.Group;
  rings: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const rings: THREE.Mesh[] = [];

  // Octagonal marble dais
  const base = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 0.36, 8), mats.darkMarble);
  base.position.y = 0.18;
  group.add(base);

  const trim = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 5.25, 0.05, 8), mats.champagneGold);
  trim.position.y = 0.36;
  group.add(trim);

  // 6 slender perimeter columns
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * 4.3;
    const z = Math.sin(angle) * 4.3;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 4.4, 12), mats.whiteMarble);
    col.position.set(x, 2.55, z);
    group.add(col);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.18, 12), mats.champagneGold);
    cap.position.set(x, 4.82, z);
    group.add(cap);
  }

  // Overhead canopy ring
  const canopyRing = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.12, 12, 48), mats.champagneGold);
  canopyRing.rotation.x = Math.PI / 2;
  canopyRing.position.y = 4.95;
  group.add(canopyRing);

  // Central pedestal & rotating brass astrolabe rings
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 1.05, 16), mats.darkMarble);
  plinth.position.y = 0.9;
  group.add(plinth);

  const ringRadii = [1.05, 0.82, 0.58];
  ringRadii.forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.032, 10, 48),
      mats.champagneGold,
    );
    ring.position.y = 2.65;
    ring.rotation.set(idx * 0.7, idx * 0.9, 0);
    group.add(ring);
    rings.push(ring);
  });

  const coreOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 2), mats.warmFilament);
  coreOrb.position.y = 2.65;
  group.add(coreOrb);

  return { group, rings };
}

/**
 * Chapter 5: Procession Milestone Archway along the promenade.
 */
export function createProcessionArch(mats: SceneMaterials): THREE.Group {
  const group = new THREE.Group();

  [-2.5, 2.5].forEach((x) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.65), mats.darkMarble);
    base.position.set(x, 0.125, 0);
    group.add(base);

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.6, 12), mats.whiteMarble);
    pillar.position.set(x, 2.05, 0);
    group.add(pillar);

    const lantern = createLanternGroup(mats, 0.72);
    lantern.position.set(x > 0 ? x - 0.55 : x + 0.55, 0.02, 0.45);
    group.add(lantern);
  });

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.09, 10, 36, Math.PI),
    mats.champagneGold,
  );
  arch.position.y = 3.85;
  group.add(arch);

  const glowBand = new THREE.Mesh(
    new THREE.TorusGeometry(2.36, 0.025, 8, 36, Math.PI),
    mats.haloGlow,
  );
  glowBand.position.y = 3.85;
  group.add(glowBand);

  const pendant = createLanternGroup(mats, 0.78);
  pendant.position.set(0, 5.45, 0);
  group.add(pendant);

  return group;
}

/**
 * Chapter 6: Starlit Wishing Rotunda at z = -92 (RSVP & Sky Lanterns).
 */
export function createWishRotunda(mats: SceneMaterials): THREE.Group {
  const group = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.35, 32), mats.darkMarble);
  floor.position.y = 0.175;
  group.add(floor);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.08, 10, 64), mats.champagneGold);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.36;
  group.add(rim);

  // 8 slender pavilion columns & dome ribs
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const x = Math.cos(angle) * 6.2;
    const z = Math.sin(angle) * 6.2;

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 5.2, 12), mats.whiteMarble);
    col.position.set(x, 2.95, z);
    group.add(col);

    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(6.2, 0.05, 8, 28, Math.PI / 2),
      mats.champagneGold,
    );
    rib.position.set(0, 5.5, 0);
    rib.rotation.y = angle;
    group.add(rib);
  }

  // Central lotus fountain / glowing basin
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.4, 0.55, 24), mats.whiteMarble);
  basin.position.y = 0.6;
  group.add(basin);

  const water = new THREE.Mesh(new THREE.CircleGeometry(1.52, 24), mats.haloGlow);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.89;
  group.add(water);

  return group;
}
