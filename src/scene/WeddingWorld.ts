import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import type { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import type { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import {
  createCelestialPavilion,
  createFloralUrnGroup,
  createLanternGroup,
  createMoonGateArch,
  createProcessionArch,
  createRoyalStageGroup,
  createSceneMaterials,
  createWishRotunda,
  SceneMaterials,
} from './props';
import {
  PetalSystem,
  SkyLanternSystem,
  SparklerSystem,
  StarlightDustSystem,
} from './particles';
import { FireworkShow } from './fireworks';
import { CHAPTERS, PROCESSION_EVENTS } from '../types/invitation';

export interface WeddingWorldCallbacks {
  onProgressChange: (progress: number, activeChapter: number) => void;
  onJootaSpotClicked: (spotId: string, label: string) => void;
  onContextLost: (lost: boolean) => void;
}

const _camPos = new THREE.Vector3();
const _lookAt = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _fwdVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export class WeddingWorld {
  private container: HTMLElement;
  private callbacks: WeddingWorldCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;

  private textures: ProceduralTextureSet;
  private mats: SceneMaterials;
  private petals: PetalSystem;
  private sparklers: SparklerSystem;
  private aisleFountains!: SparklerSystem;
  private stageShow!: FireworkShow;
  private finaleShow!: FireworkShow;
  private dust: StarlightDustSystem;
  private skyLanterns: SkyLanternSystem;

  private crescentGroup!: THREE.Group;
  private astrolabeRings: THREE.Mesh[] = [];
  private stageShoesGroup!: THREE.Group;
  private stageClickables: THREE.Object3D[] = [];
  private shoesFound = false;
  private shoesFoundAnim = 0;

  // Continuous 3D camera spline
  private posCurve: THREE.CatmullRomCurve3;
  private lookCurve: THREE.CatmullRomCurve3;
  private targetProgress = 0;
  private currentProgress = 0;
  private autoTour = false;
  private pointerX = 0;
  private pointerY = 0;
  private smoothPointerX = 0;
  private smoothPointerY = 0;
  private dragYaw = 0;
  private targetDragYaw = 0;

  private raycaster = new THREE.Raycaster();
  private ndcMouse = new THREE.Vector2();
  private lastHoverCheck = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private isPointerDown = false;
  private lastChapterIndex = 0;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: WeddingWorldCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.9;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.touchAction = 'none';

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1c0509);
    this.scene.fog = new THREE.FogExp2(0x1c0509, 0.0185);

    this.camera = new THREE.PerspectiveCamera(width / height < 0.8 ? 64 : 48, width / height, 0.1, 180);

    // Mandatory Studio PMREM Environment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.mats = createSceneMaterials(this.textures, this.isSoftwareGl);

    this.setupLighting();
    this.buildEstateWorld();

    this.petals = new PetalSystem(this.textures, 440);
    this.scene.add(this.petals.mesh);

    this.sparklers = new SparklerSystem(this.textures, [
      new THREE.Vector3(-4.6, 0.45, -1.6),
      new THREE.Vector3(4.6, 0.45, -1.6),
      new THREE.Vector3(-4.2, 0.45, -26.5),
      new THREE.Vector3(4.2, 0.45, -26.5),
    ]);
    this.scene.add(this.sparklers.points);

    this.stageShow = new FireworkShow(this.textures, new THREE.Vector3(0, 4.4, -27), 16);
    this.finaleShow = new FireworkShow(this.textures, new THREE.Vector3(0, 4.8, -90), 14);
    this.scene.add(this.stageShow.group, this.finaleShow.group);

    // Anaar fountains standing on both edges of the aisle
    this.aisleFountains = new SparklerSystem(
      this.textures,
      [18, 11].flatMap((z) => [-2.7, 2.7].map((x) => new THREE.Vector3(x, 0.1, z))),
      640,
    );
    this.aisleFountains.spreadScale = 0.3;
    this.aisleFountains.setIntensity(1.7);
    const spark = this.aisleFountains.points.material as THREE.PointsMaterial;
    spark.size = 0.11;
    spark.opacity = 0.95;
    spark.color.set(0xffd27a);
    this.aisleFountains.points.visible = false;
    this.scene.add(this.aisleFountains.points);

    this.dust = new StarlightDustSystem(this.textures, 780);
    this.scene.add(this.dust.points);

    this.skyLanterns = new SkyLanternSystem(26);
    this.scene.add(this.skyLanterns.group);

    // Continuous 3D Spline across all 6 Chapters (z = +29 -> z = -82)
    this.posCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.55, 29.0),     // t=0.00 Chapter 1: Grand Entrance looking down aisle
      new THREE.Vector3(0, 2.75, 16.5),     // t=0.12 Flying down the illuminated aisle
      new THREE.Vector3(0, 3.25, 6.2),      // t=0.24 Chapter 2: Moon-Gate & Families
      new THREE.Vector3(0, 2.95, -5.5),     // t=0.33 Gliding through the floral arch
      new THREE.Vector3(0, 2.45, -19.2),    // t=0.44 Chapter 3: Interactive 3D Joota Chupai Stage
      new THREE.Vector3(2.4, 2.85, -34.5),  // t=0.53 Sweeping around the royal stage
      new THREE.Vector3(0, 2.8, -38.8),     // t=0.62 Chapter 4: Celestial Sundial Pavilion
      new THREE.Vector3(-1.4, 2.55, -52.5), // t=0.71 Approaching the Procession Promenade
      new THREE.Vector3(0, 2.45, -62.5),    // t=0.80 Chapter 5: Illuminated Procession Walk
      new THREE.Vector3(0, 3.1, -80.5),     // t=1.00 Chapter 6: Starlit Wishing Rotunda
    ]);

    this.lookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3.3, 0.0),       // Looking through aisle to the Floral Moon-Gate
      new THREE.Vector3(0, 3.7, -1.0),
      new THREE.Vector3(0, 3.9, -2.5),      // Centered on Crescent inside Moon-Gate
      new THREE.Vector3(0, 2.5, -18.0),
      new THREE.Vector3(0, 1.35, -26.2),    // Focused on 3D Royal Sofa & hidden shoes
      new THREE.Vector3(0, 1.9, -38.0),
      new THREE.Vector3(0, 2.4, -46.0),     // Focused on Celestial Astrolabe Pavilion
      new THREE.Vector3(0, 2.3, -63.0),
      new THREE.Vector3(0, 2.4, -74.0),     // Looking down the 4 Procession arches
      new THREE.Vector3(0, 2.6, -93.0),     // Centered on Starlit Wishing Rotunda & sky lanterns
    ]);

    this.updateCameraFromProgress(0);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private setupLighting(): void {
    // Calm moonlit sage sky / warm stone bounce
    const hemi = new THREE.HemisphereLight(0xb8cbbd, 0x221b14, 0.62);
    this.scene.add(hemi);

    // Soft warm directional moonlight
    const keyLight = new THREE.DirectionalLight(0xffe6c7, 1.15);
    keyLight.position.set(12, 22, 18);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 70;
      keyLight.shadow.camera.left = -18;
      keyLight.shadow.camera.right = 18;
      keyLight.shadow.camera.top = 18;
      keyLight.shadow.camera.bottom = -18;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    // Gentle studio softboxes on GPU (no harsh floodlights)
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const stageSoftbox = new THREE.RectAreaLight(0xf6dbb4, 1.8, 7, 3.5);
      stageSoftbox.position.set(0, 5.2, -22.5);
      stageSoftbox.lookAt(0, 1.5, -26.5);
      this.scene.add(stageSoftbox);

      const archSoftbox = new THREE.RectAreaLight(0xf3dfc4, 1.6, 6.5, 3.5);
      archSoftbox.position.set(0, 5.8, 4.0);
      archSoftbox.lookAt(0, 3.5, 0);
      this.scene.add(archSoftbox);
    }

    // Soft, intimate candlelit point lights at each courtyard landmark
    const archGlow = new THREE.PointLight(0xf7d7a8, 1.62, 20, 1.5);
    archGlow.position.set(0, 4.0, 0.8);
    this.scene.add(archGlow);

    const stageGlow = new THREE.PointLight(0xf7dab0, 1.71, 18, 1.5);
    stageGlow.position.set(0, 3.8, -24.5);
    this.scene.add(stageGlow);

    const pavilionGlow = new THREE.PointLight(0xf2d19e, 1.53, 16, 1.5);
    pavilionGlow.position.set(0, 3.6, -46.0);
    this.scene.add(pavilionGlow);

    const rotundaGlow = new THREE.PointLight(0xf5d09c, 1.8, 22, 1.4);
    rotundaGlow.position.set(0, 4.0, -92.0);
    this.scene.add(rotundaGlow);
  }

  private buildEstateWorld(): void {
    // 1. Expansive continuous garden-courtyard stone floor
    const groundGeo = new THREE.PlaneGeometry(140, 200);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x2a0810,
      roughness: 0.8,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -40);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Calm Ivory-Limestone Courtyard Walkway (z = +32 to z = -100, offset +0.025m on Y)
    const aisleGeo = new THREE.PlaneGeometry(4.4, 134);
    const aisleMat = new THREE.MeshStandardMaterial({
      map: this.textures.runwayMap,
      roughnessMap: this.textures.runwayRoughness,
      roughness: 0.42,
      metalness: 0.08,
      emissive: 0x1a100c,
      emissiveIntensity: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const aisle = new THREE.Mesh(aisleGeo, aisleMat);
    aisle.rotation.x = -Math.PI / 2;
    aisle.position.set(0, 0.025, -34);
    aisle.receiveShadow = true;
    this.scene.add(aisle);

    // Subtle aisle curb strips (gold trim)
    [-2.24, 2.24].forEach((x) => {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.05, 134),
        this.mats.champagneGold,
      );
      strip.position.set(x, 0.025, -34);
      this.scene.add(strip);
    });

    // 3. Aisle Lanterns & Floral Urns along Entrance Walkway (z = +26 down to +4)
    for (let z = 25; z >= 4; z -= 4.2) {
      [-2.85, 2.85].forEach((x) => {
        const lantern = createLanternGroup(this.mats, 1.0);
        lantern.position.set(x, 0, z);
        this.scene.add(lantern);
      });

      [-3.9, 3.9].forEach((x) => {
        const urn = createFloralUrnGroup(this.mats, 1.05);
        urn.position.set(x, 0, z - 1.8);
        this.scene.add(urn);
      });
    }

    // 4. Hero Circular Floral Moon-Gate Arch at z = 0
    const moonGate = createMoonGateArch(this.mats);
    moonGate.group.position.set(0, 0, 0);
    this.crescentGroup = moonGate.crescentGroup;
    this.scene.add(moonGate.group);

    // 5. Iconic Backlit Fluted Architectural Colonnade Walls behind Moon-Gate
    const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(10, 9.2, 0.45), this.mats.flutedWall);
    wallLeft.position.set(-9.4, 4.6, -3.8);
    wallLeft.rotation.y = 0.14;
    this.scene.add(wallLeft);

    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(10, 9.2, 0.45), this.mats.flutedWall);
    wallRight.position.set(9.4, 4.6, -3.8);
    wallRight.rotation.y = -0.14;
    this.scene.add(wallRight);

    // Subtle side floral banks beside the Moon-Gate
    [-5.8, -7.2, 5.8, 7.2].forEach((x) => {
      const bank = createFloralUrnGroup(this.mats, 1.15);
      bank.position.set(x, 0, -0.6);
      this.scene.add(bank);
    });

    // 6. Chapter 2->3 Transition Courtyard Lanterns (z = -6 to -18)
    for (let z = -7; z >= -18; z -= 5.5) {
      [-3.1, 3.1].forEach((x) => {
        const l = createLanternGroup(this.mats, 0.92);
        l.position.set(x, 0, z);
        this.scene.add(l);
      });
    }

    // 7. Chapter 3: Interactive 3D Royal Stage (Joota Chupai) at z = -26.5
    const stage = createRoyalStageGroup(this.mats);
    stage.group.position.set(0, 0, -26.5);
    this.stageShoesGroup = stage.shoesGroup;
    this.stageClickables = stage.clickableTargets;
    this.scene.add(stage.group);

    // 8. Chapter 4: Celestial Sundial Pavilion at z = -46
    const pavilion = createCelestialPavilion(this.mats);
    pavilion.group.position.set(0, 0, -46);
    this.astrolabeRings = pavilion.rings;
    this.scene.add(pavilion.group);

    // 9. Chapter 5: 4 Procession Milestone Arches (z = -60, -65, -70, -75)
    PROCESSION_EVENTS.forEach((evt) => {
      const arch = createProcessionArch(this.mats);
      arch.position.set(0, 0, evt.z);
      this.scene.add(arch);
    });

    // 10. Chapter 6: Starlit Wishing Rotunda at z = -92
    const rotunda = createWishRotunda(this.mats);
    rotunda.position.set(0, 0, -92);
    this.scene.add(rotunda);

    // 11. Distant Starfield Sky Dome
    const starCount = 650;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.45;
      const r = 95 + Math.random() * 25;
      starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPos[i * 3 + 1] = Math.cos(phi) * r + 4;
      starPos[i * 3 + 2] = -35 + Math.sin(phi) * Math.sin(theta) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf7ebdc,
      size: 0.45,
      transparent: true,
      opacity: 0.78,
    });
    const stars = new THREE.Points(starGeo, starMat);
    this.scene.add(stars);
  }

  public setTargetProgress(t: number, disableAutoTour = true): void {
    this.targetProgress = THREE.MathUtils.clamp(t, 0, 1);
    if (disableAutoTour) {
      this.autoTour = false;
    }
  }

  public jumpToChapter(chapterIndex: number): void {
    const ch = CHAPTERS[THREE.MathUtils.clamp(chapterIndex, 0, CHAPTERS.length - 1)];
    this.setTargetProgress(ch.t, true);
  }

  public setAutoTour(enabled: boolean): void {
    this.autoTour = enabled;
  }

  public setShoesFound(found: boolean): void {
    this.shoesFound = found;
    if (!found && this.stageShoesGroup) {
      this.shoesFoundAnim = 0;
      this.stageShoesGroup.position.set(1.62, 0.62, 0.72);
      this.stageShoesGroup.rotation.y = -0.45;
      this.stageShoesGroup.scale.setScalar(1);
    }
  }

  public launchWishLantern(): void {
    this.skyLanterns.launchWishLantern();
  }

  private updateCameraFromProgress(t: number): void {
    const clamped = THREE.MathUtils.clamp(t, 0, 1);
    this.posCurve.getPointAt(clamped, _camPos);
    this.lookCurve.getPointAt(clamped, _lookAt);

    // Subtle pointer parallax + horizontal peek offset
    _fwdVec.subVectors(_lookAt, _camPos).normalize();
    _rightVec.crossVectors(_fwdVec, this.camera.up).normalize();

    const lateral = this.smoothPointerX * 0.48 + this.dragYaw * 1.4;
    const vertical = -this.smoothPointerY * 0.28;

    this.camera.position.copy(_camPos).addScaledVector(_rightVec, lateral);
    this.camera.position.y += vertical;
    this.camera.lookAt(
      _lookAt.x + this.smoothPointerX * 0.35 + this.dragYaw * 0.6,
      _lookAt.y - this.smoothPointerY * 0.25,
      _lookAt.z,
    );
  }

  private getNearestChapter(t: number): number {
    let best = 0;
    let minDiff = Infinity;
    for (const ch of CHAPTERS) {
      const diff = Math.abs(ch.t - t);
      if (diff < minDiff) {
        minDiff = diff;
        best = ch.index;
      }
    }
    return best;
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;

    const onWheel = (e: WheelEvent) => {
      // Allow inner scroll only if hovering a scrollable element with actual overflow
      const targetEl = e.target as HTMLElement | null;
      const scrollable = targetEl?.closest('.inner-scroll') as HTMLElement | null;
      if (scrollable && scrollable.scrollHeight > scrollable.clientHeight + 2) {
        const atTop = scrollable.scrollTop <= 0 && e.deltaY < 0;
        const atBottom =
          scrollable.scrollTop + scrollable.clientHeight >= scrollable.scrollHeight - 1 &&
          e.deltaY > 0;
        if (!atTop && !atBottom) {
          return;
        }
      }

      e.preventDefault();
      this.autoTour = false;
      const lineMultiplier = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1;
      const dy = e.deltaY * lineMultiplier;
      const delta = dy * 0.00042;
      this.targetProgress = THREE.MathUtils.clamp(this.targetProgress + delta, 0, 1);
    };

    const onPointerDown = (e: PointerEvent) => {
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('button, a, input, textarea, label, .panel, nav')) {
        return;
      }
      this.isPointerDown = true;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      this.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      if (this.isPointerDown) {
        const dx = e.clientX - this.pointerDownPos.x;
        const dy = e.clientY - this.pointerDownPos.y;
        // Vertical drag glides along the 3D path; horizontal drag peeks around
        if (Math.abs(dy) > 3) {
          this.autoTour = false;
          this.targetProgress = THREE.MathUtils.clamp(
            this.targetProgress - dy * 0.0009,
            0,
            1,
          );
          this.pointerDownPos = { x: e.clientX, y: e.clientY };
        }
        this.targetDragYaw = THREE.MathUtils.clamp(-dx * 0.0035, -1.0, 1.0);
      }

      // Throttled hover raycast on Joota Chupai stage props
      const now = performance.now();
      if (now - this.lastHoverCheck > 60 && this.lastChapterIndex === 2) {
        this.lastHoverCheck = now;
        this.ndcMouse.set(this.pointerX, -this.pointerY);
        this.raycaster.setFromCamera(this.ndcMouse, this.camera);
        const hits = this.raycaster.intersectObjects(this.stageClickables, false);
        canvas.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      } else if (this.lastChapterIndex !== 2) {
        canvas.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const moveDist = Math.hypot(
        e.clientX - this.pointerDownPos.x,
        e.clientY - this.pointerDownPos.y,
      );
      this.isPointerDown = false;
      this.targetDragYaw = 0;

      // Tap / click detection for 3D Joota Chupai stage
      if (moveDist < 8 && this.lastChapterIndex === 2) {
        const rect = canvas.getBoundingClientRect();
        this.ndcMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.ndcMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.ndcMouse, this.camera);
        const hits = this.raycaster.intersectObjects(this.stageClickables, false);
        if (hits.length > 0) {
          const hit = hits[0].object;
          const spotId = String(hit.userData.jootaSpot || 'stage');
          const label = String(hit.userData.label || 'Stage');
          this.callbacks.onJootaSpotClicked(spotId, label);
        }
      }
    };

    const onResize = () => {
      if (this.disposed) return;
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      this.camera.aspect = w / h;
      this.camera.fov = w / h < 0.8 ? 64 : 48;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      if (this.composer) {
        this.composer.setSize(w, h);
      }
      if (this.bloomPass) {
        this.bloomPass.resolution.set(w, h);
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost(true);
    };

    const onContextRestored = () => {
      this.callbacks.onContextLost(false);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    this.cleanupListeners = () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
    };
  }

  private cleanupListeners: () => void = () => {};

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.08);
      const elapsed = this.clock.elapsedTime;

      if (this.autoTour) {
        this.targetProgress = Math.min(1, this.targetProgress + dt * 0.032);
        if (this.targetProgress >= 0.999) {
          this.autoTour = false;
        }
      }

      // Smooth exponential damping along continuous 3D path
      const prevProgress = this.currentProgress;
      this.currentProgress = THREE.MathUtils.damp(
        this.currentProgress,
        this.targetProgress,
        3.4,
        dt,
      );
      this.smoothPointerX = THREE.MathUtils.damp(this.smoothPointerX, this.pointerX, 5.0, dt);
      this.smoothPointerY = THREE.MathUtils.damp(this.smoothPointerY, this.pointerY, 5.0, dt);
      this.dragYaw = THREE.MathUtils.damp(this.dragYaw, this.targetDragYaw, 5.5, dt);

      const activeIdx = this.getNearestChapter(this.currentProgress);
      if (
        Math.abs(this.currentProgress - prevProgress) > 0.0004 ||
        activeIdx !== this.lastChapterIndex
      ) {
        this.lastChapterIndex = activeIdx;
        this.callbacks.onProgressChange(this.currentProgress, activeIdx);
      }

      this.updateCameraFromProgress(this.currentProgress);

      // Animate Crescent Moon gentle sway inside the Moon-Gate
      if (this.crescentGroup) {
        this.crescentGroup.rotation.z = Math.sin(elapsed * 0.85) * 0.06;
        // Gently lowers into view as user enters Chapter 2
        const moonDrop = THREE.MathUtils.smoothstep(this.currentProgress, 0.05, 0.25);
        this.crescentGroup.position.y = 7.9 - moonDrop * 0.75;
      }

      // Animate Celestial Astrolabe Rings (Chapter 4)
      this.astrolabeRings.forEach((ring, idx) => {
        ring.rotation.x += dt * (0.28 + idx * 0.14);
        ring.rotation.y += dt * (0.35 - idx * 0.1);
      });

      // Animate Found Golden Khussa Shoes onto glowing front pedestal!
      if (this.shoesFound && this.shoesFoundAnim < 1) {
        this.shoesFoundAnim = Math.min(1, this.shoesFoundAnim + dt * 1.6);
        const ease = 1 - Math.pow(1 - this.shoesFoundAnim, 3);
        this.stageShoesGroup.position.set(
          THREE.MathUtils.lerp(1.62, 0, ease),
          THREE.MathUtils.lerp(0.62, 1.32, ease) + Math.sin(ease * Math.PI) * 0.55,
          THREE.MathUtils.lerp(0.72, 0.85, ease),
        );
        this.stageShoesGroup.rotation.y = THREE.MathUtils.lerp(-0.45, 0.15, ease);
        this.stageShoesGroup.scale.setScalar(THREE.MathUtils.lerp(1, 1.45, ease));
      } else if (this.shoesFound) {
        this.stageShoesGroup.position.y = 1.32 + Math.sin(elapsed * 2.2) * 0.06;
        this.stageShoesGroup.rotation.y += dt * 0.45;
      }

      // Gentle candle-ember shimmer during Entrance -> Moon-Gate glide
      const speedBoost = Math.abs(this.targetProgress - this.currentProgress) * 10;
      const archProximity = 1 - Math.min(1, Math.abs(this.currentProgress - 0.16) / 0.2);
      this.sparklers.setIntensity(0.22 + archProximity * 0.4 + (this.shoesFound ? 0.25 : 0));

      this.petals.update(dt, elapsed, Math.min(1.5, speedBoost));
      this.sparklers.update(dt);
      const p = this.currentProgress;
      this.stageShow.update(dt, p > 0.28 && p < 0.66);
      this.finaleShow.update(dt, p > 0.9);
      const fountainsOn = this.currentProgress > 0.008 && this.currentProgress < 0.3;
      this.aisleFountains.points.visible = fountainsOn;
      if (fountainsOn) this.aisleFountains.update(dt);
      this.dust.update(elapsed);
      this.skyLanterns.update(dt, elapsed);

      if (this.composer && !this.isSoftwareGl) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.cleanupListeners();

    this.petals.dispose();
    this.sparklers.dispose();
    this.stageShow.dispose();
    this.finaleShow.dispose();
    this.aisleFountains.dispose();
    this.dust.dispose();
    this.skyLanterns.dispose();
    this.mats.dispose();
    this.textures.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else if (m.material) {
          m.material.dispose();
        }
      }
    });
    if (this.scene.environment) {
      this.scene.environment.dispose();
    }

    if (this.composer) {
      this.composer.dispose();
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
