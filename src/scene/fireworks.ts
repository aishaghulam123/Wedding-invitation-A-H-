import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

const PER_BURST = 160;
const COLORS = [0xffd27a, 0xff5a5f, 0xff9a3c, 0xfff1d0, 0xff6fae];

/** Sky-shot patakhe: several shells bursting one after another around a point */
export class FireworkShow {
  public group = new THREE.Group();
  private bursts: { points: THREE.Points; velocity: Float32Array; age: number }[] = [];

  constructor(textures: ProceduralTextureSet, private center: THREE.Vector3, count = 7) {
    for (let i = 0; i < count; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PER_BURST * 3), 3));
      const mat = new THREE.PointsMaterial({
        size: 0.21,
        map: textures.glowSprite,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      points.visible = false;
      this.group.add(points);
      this.bursts.push({ points, velocity: new Float32Array(PER_BURST * 3), age: -i * 0.2 });
    }
    this.group.visible = false;
  }

  private launch(b: FireworkShow['bursts'][number]): void {
    const x = this.center.x + (Math.random() - 0.5) * 7;
    const y = this.center.y + (Math.random() - 0.5) * 2.4;
    const z = this.center.z + (Math.random() - 0.5) * 2;
    const pos = b.points.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < PER_BURST; i++) {
      pos.setXYZ(i, x, y, z);
      const d = new THREE.Vector3().randomDirection().multiplyScalar(2 + Math.random() * 1.6);
      d.toArray(b.velocity, i * 3);
    }
    (b.points.material as THREE.PointsMaterial).color.setHex(
      COLORS[Math.floor(Math.random() * COLORS.length)],
    );
  }

  public update(dt: number, active: boolean): void {
    this.group.visible = active;
    if (!active) return;
    for (const b of this.bursts) {
      const before = b.age;
      b.age += dt;
      if (b.age > 2.8) b.age = -Math.random() * 0.4;
      b.points.visible = b.age >= 0;
      if (b.age < 0) continue;
      if (before < 0) this.launch(b);
      const pos = b.points.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < PER_BURST; i++) {
        const k = i * 3;
        b.velocity[k + 1] -= 0.9 * dt;
        const drag = 1 - 0.8 * dt;
        b.velocity[k] *= drag;
        b.velocity[k + 2] *= drag;
        pos.setXYZ(
          i,
          pos.getX(i) + b.velocity[k] * dt,
          pos.getY(i) + b.velocity[k + 1] * dt,
          pos.getZ(i) + b.velocity[k + 2] * dt,
        );
      }
      pos.needsUpdate = true;
      (b.points.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - b.age / 2.8);
    }
  }

  public dispose(): void {
    for (const b of this.bursts) {
      b.points.geometry.dispose();
      (b.points.material as THREE.Material).dispose();
    }
  }
}
