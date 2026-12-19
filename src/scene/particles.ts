import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

/**
 * 3D tumbling ivory rose petals drifting softly down the entire aisle & stage.
 */
export class PetalSystem {
  public mesh: THREE.InstancedMesh;
  private count: number;
  private data: {
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    rx: number;
    ry: number;
    rz: number;
    vrx: number;
    vry: number;
    scale: number;
    phase: number;
  }[];
  private dummy = new THREE.Object3D();

  constructor(textures: ProceduralTextureSet, count = 420) {
    this.count = count;
    const geo = new THREE.PlaneGeometry(0.14, 0.16);
    const mat = new THREE.MeshBasicMaterial({
      map: textures.petalMap,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide,
      opacity: 0.92,
      depthWrite: false,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.frustumCulled = false;

    this.data = [];
    for (let i = 0; i < count; i++) {
      this.data.push({
        x: (Math.random() - 0.5) * 14,
        y: 0.3 + Math.random() * 11,
        z: 32 - Math.random() * 135,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.35 + Math.random() * 0.55),
        vz: (Math.random() - 0.5) * 0.25,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 2.2,
        vry: (Math.random() - 0.5) * 2.2,
        scale: 0.65 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public update(dt: number, elapsed: number, swirlBoost = 0): void {
    for (let i = 0; i < this.count; i++) {
      const p = this.data[i];
      const sway = Math.sin(elapsed * 1.4 + p.phase) * (0.35 + swirlBoost * 0.8);
      p.x += (p.vx + sway) * dt;
      p.y += p.vy * (1 + swirlBoost * 0.25) * dt;
      p.z += p.vz * dt;
      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;

      if (p.y < 0.06) {
        p.y = 10.5 + Math.random() * 2.5;
        p.x = (Math.random() - 0.5) * 14;
      }

      this.dummy.position.set(p.x, p.y, p.z);
      this.dummy.rotation.set(p.rx, p.ry, p.rz);
      this.dummy.scale.setScalar(p.scale);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

/**
 * Fountain sparklers erupting in luminous golden arcs on both sides of the stage & arches.
 */
export class SparklerSystem {
  public points: THREE.Points;
  private count: number;
  private positions: Float32Array;
  private velocities: Float32Array;
  private life: Float32Array;
  private maxLife: Float32Array;
  private origins: THREE.Vector3[];
  private burstIntensity = 0.35;
  public spreadScale = 1;

  constructor(textures: ProceduralTextureSet, origins: THREE.Vector3[], count = 180) {
    this.count = count;
    this.origins = origins;
    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);
    this.life = new Float32Array(count);
    this.maxLife = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      this.respawn(i, true);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.18,
      map: textures.glowSprite,
      color: 0xefd39c,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
  }

  public setIntensity(val: number): void {
    this.burstIntensity = THREE.MathUtils.clamp(val, 0.15, 1.8);
  }

  private respawn(i: number, randomAge = false): void {
    const origin = this.origins[i % this.origins.length];
    const i3 = i * 3;
    this.positions[i3] = origin.x + (Math.random() - 0.5) * 0.25;
    this.positions[i3 + 1] = origin.y;
    this.positions[i3 + 2] = origin.z + (Math.random() - 0.5) * 0.25;

    const spread = 0.55 + this.burstIntensity * 0.55;
    this.velocities[i3] = (Math.random() - 0.5) * spread * 1.1 * (this.spreadScale ?? 1);
    this.velocities[i3 + 1] = (1.6 + Math.random() * 2.2) * (0.55 + this.burstIntensity * 0.4);
    this.velocities[i3 + 2] = (Math.random() - 0.5) * spread * 1.1 * (this.spreadScale ?? 1);

    const max = 0.8 + Math.random() * 1.1;
    this.maxLife[i] = max;
    this.life[i] = randomAge ? Math.random() * max : 0;
  }

  public update(dt: number): void {
    const gravity = 4.2;
    for (let i = 0; i < this.count; i++) {
      this.life[i] += dt;
      if (this.life[i] >= this.maxLife[i]) {
        this.respawn(i, false);
        continue;
      }
      const i3 = i * 3;
      this.velocities[i3 + 1] -= gravity * dt;
      this.positions[i3] += this.velocities[i3] * dt;
      this.positions[i3 + 1] += this.velocities[i3 + 1] * dt;
      this.positions[i3 + 2] += this.velocities[i3 + 2] * dt;
      if (this.positions[i3 + 1] < 0.05) {
        this.positions[i3 + 1] = 0.05;
        this.velocities[i3 + 1] *= -0.25;
      }
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }

  public dispose(): void {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}

/**
 * Ambient starlight & golden bokeh embers floating along the entire 3D estate.
 */
export class StarlightDustSystem {
  public points: THREE.Points;
  private count: number;
  private basePos: Float32Array;
  private positions: Float32Array;

  constructor(textures: ProceduralTextureSet, count = 750) {
    this.count = count;
    this.basePos = new Float32Array(count * 3);
    this.positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 32;
      const y = 0.25 + Math.random() * 14;
      const z = 36 - Math.random() * 145;
      const i3 = i * 3;
      this.basePos[i3] = x;
      this.basePos[i3 + 1] = y;
      this.basePos[i3 + 2] = z;
      this.positions[i3] = x;
      this.positions[i3 + 1] = y;
      this.positions[i3 + 2] = z;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.16,
      map: textures.glowSprite,
      color: 0xeed4a6,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
  }

  public update(elapsed: number): void {
    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      this.positions[i3] = this.basePos[i3] + Math.sin(elapsed * 0.45 + i * 0.3) * 0.28;
      this.positions[i3 + 1] = this.basePos[i3 + 1] + Math.cos(elapsed * 0.55 + i * 0.7) * 0.22;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }

  public dispose(): void {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
  }
}

/**
 * Floating illuminated Sky Lanterns ascending above the Chapter 6 Wishing Rotunda.
 */
export class SkyLanternSystem {
  public group = new THREE.Group();
  private lanterns: {
    mesh: THREE.Group;
    speed: number;
    phase: number;
    radius: number;
    angle: number;
  }[] = [];

  constructor(count = 26) {
    const bodyGeo = new THREE.CylinderGeometry(0.24, 0.16, 0.46, 8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf5d6a4,
      emissive: 0xd49648,
      emissiveIntensity: 0.3,
      roughness: 0.7,
      transparent: true,
      opacity: 0.88,
    });
    const coreGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff5dc });

    for (let i = 0; i < count; i++) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.position.y = -0.1;
      g.add(body, core);

      const angle = Math.random() * Math.PI * 2;
      const radius = 2.5 + Math.random() * 11;
      g.position.set(
        Math.cos(angle) * radius,
        1.5 + Math.random() * 14,
        -92 + Math.sin(angle) * radius,
      );
      this.group.add(g);
      this.lanterns.push({
        mesh: g,
        speed: 0.45 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        radius,
        angle,
      });
    }
  }

  public launchWishLantern(): void {
    const target = this.lanterns[Math.floor(Math.random() * this.lanterns.length)];
    target.mesh.position.set((Math.random() - 0.5) * 2.2, 1.35, -92 + (Math.random() - 0.5) * 2.2);
    target.speed = 1.15;
    target.mesh.scale.setScalar(1.35);
  }

  public update(dt: number, elapsed: number): void {
    for (const l of this.lanterns) {
      l.mesh.position.y += l.speed * dt;
      l.mesh.position.x += Math.sin(elapsed * 0.5 + l.phase) * 0.22 * dt;
      l.mesh.rotation.y += 0.2 * dt;
      if (l.mesh.position.y > 19) {
        l.mesh.position.y = 1.2;
        l.mesh.position.x = Math.cos(l.angle) * l.radius;
        l.mesh.position.z = -92 + Math.sin(l.angle) * l.radius;
        l.speed = 0.45 + Math.random() * 0.5;
        l.mesh.scale.setScalar(1);
      }
    }
  }

  public dispose(): void {
    this.group.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        (c as THREE.Mesh).geometry.dispose();
        const m = (c as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
        else m.dispose();
      }
    });
  }
}
