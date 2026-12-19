"use client";

import { type RefObject, useEffect, useRef } from "react";
import * as THREE from "three";
import { FIELD_REGIONS, RESEARCH_HUBS } from "@/lib/clarifield-seed";

interface OneTakeEarthEngineProps {
  /** Live timeline clock in seconds (0..18), updated at 60fps via ref */
  timeRef: RefObject<number>;
}

const SF_COORDS: readonly [number, number] = [37.7749, -122.4194];
const MEKONG_COORDS: readonly [number, number] = [10.0452, 105.7469];

const GLOBAL_CITY_LIGHTS: ReadonlyArray<readonly [number, number, number]> = [
  // North America
  [37.77, -122.41, 1.0],
  [34.05, -118.24, 0.9],
  [40.71, -74.0, 1.0],
  [41.88, -87.63, 0.85],
  [43.65, -79.38, 0.75],
  [19.43, -99.13, 0.95],
  [17.07, -96.73, 0.7],
  // South America
  [-13.53, -71.97, 0.8],
  [-12.05, -77.04, 0.85],
  [-23.55, -46.63, 1.0],
  [-34.6, -58.38, 0.9],
  [4.71, -74.07, 0.85],
  // Europe
  [51.51, -0.13, 1.0],
  [48.86, 2.35, 0.95],
  [46.2, 6.14, 0.9],
  [52.52, 13.4, 0.85],
  [40.42, -3.7, 0.8],
  [41.9, 12.5, 0.8],
  // Africa
  [30.04, 31.24, 0.95],
  [6.52, 3.38, 0.9],
  [-0.3, 36.08, 0.85],
  [-1.29, 36.82, 0.9],
  [-26.2, 28.05, 0.85],
  // Asia & Oceania
  [25.2, 55.27, 0.9],
  [19.08, 72.88, 0.95],
  [28.61, 77.21, 0.95],
  [26.14, 91.74, 0.8],
  [10.04, 105.75, 0.95],
  [10.82, 106.63, 0.95],
  [13.76, 100.5, 0.9],
  [1.35, 103.82, 0.95],
  [31.23, 121.47, 1.0],
  [39.9, 116.4, 0.95],
  [35.68, 139.69, 1.0],
  [37.57, 126.98, 0.95],
  [-6.21, 106.85, 0.9],
  [-33.87, 151.21, 0.85],
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

function easeInExpo(t: number): number {
  const x = clamp01(t);
  return x === 0 ? 0 : Math.pow(2, 10 * x - 10);
}

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function latLngToRotation(lat: number, lng: number): { rotX: number; rotY: number } {
  return {
    rotY: ((-lng - 90) * Math.PI) / 180,
    rotX: ((lat * Math.PI) / 180) * 0.95,
  };
}

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  const delta = ((target - current + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return current + delta * alpha;
}

function buildNightCityLightsTexture(baseImage?: HTMLImageElement): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Deep nocturnal ocean base
    ctx.fillStyle = "#040811";
    ctx.fillRect(0, 0, w, h);

    if (baseImage) {
      // Draw NASA albedo as moody dark nocturnal relief
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.filter = "contrast(135%) brightness(42%) saturate(45%)";
      ctx.drawImage(baseImage, 0, 0, w, h);
      ctx.restore();
    }

    // Subtle oceanic latitude/longitude telemetry grid
    ctx.strokeStyle = "rgba(16, 185, 129, 0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Render luminous orbital city night-light clusters
    GLOBAL_CITY_LIGHTS.forEach(([lat, lng, intensity], idx) => {
      const cx = ((lng + 180) / 360) * w;
      const cy = ((90 - lat) / 180) * h;

      // Primary city glow halo
      const haloR = 16 + intensity * 18;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, haloR);
      grad.addColorStop(0, `rgba(253, 230, 138, ${0.85 * intensity})`);
      grad.addColorStop(0.28, `rgba(245, 158, 11, ${0.42 * intensity})`);
      grad.addColorStop(0.62, "rgba(16, 185, 129, 0.14)");
      grad.addColorStop(1, "rgba(4, 8, 17, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Secondary urban sprawl micro-lights around each metro
      for (let k = 0; k < 12; k++) {
        const s1 = Math.sin((idx + 1) * 73.1 + k * 19.7) * 43758.5453;
        const s2 = Math.cos((idx + 1) * 41.3 + k * 29.1) * 24634.6345;
        const rx = ((s1 - Math.floor(s1)) - 0.5) * 32;
        const ry = ((s2 - Math.floor(s2)) - 0.5) * 18;
        const r = 1.2 + (k % 3) * 0.7;
        ctx.fillStyle = k % 4 === 0 ? "rgba(110, 231, 183, 0.78)" : "rgba(253, 224, 140, 0.82)";
        ctx.beginPath();
        ctx.arc(cx + rx, cy + ry, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const ATMOSPHERE_VERTEX_SHADER = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT_SHADER = `
  uniform float uBoost;
  varying vec3 vNormal;
  void main() {
    float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
    vec3 emerald = vec3(0.063, 0.78, 0.55);
    vec3 cyan = vec3(0.055, 0.69, 0.93);
    vec3 ivory = vec3(0.98, 0.976, 0.965);
    vec3 baseGlow = mix(emerald, cyan, 0.35);
    vec3 glow = mix(baseGlow, ivory, uBoost * 0.75) * intensity * (1.45 + uBoost * 2.8);
    gl_FragColor = vec4(glow, clamp(intensity * (1.25 + uBoost * 1.4), 0.0, 0.98));
  }
`;

export default function OneTakeEarthEngine({ timeRef }: OneTakeEarthEngineProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 100);
    const isCompact = width < 640;
    const orbitalZ = isCompact ? 3.35 : 2.78;
    camera.position.set(0, 0.05, orbitalZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // 1. Deep-Space Starfield (multi-layered deterministic stars)
    const starCount = 700;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const k = i + 0.5;
      const phi = Math.acos(1 - (2 * k) / starCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;
      const r = 4.6 + (i % 13) * 0.55;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.024,
      transparent: true,
      opacity: 0.62,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x64748b, 0.95);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xe2e8f0, 1.5);
    sunLight.position.set(3.2, 2.0, 3.6);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.75);
    rimLight.position.set(-3.6, -1.0, -2.0);
    scene.add(rimLight);

    // Master Earth Group
    const earthGroup = new THREE.Group();
    const sfRot = latLngToRotation(SF_COORDS[0], SF_COORDS[1]);
    earthGroup.rotation.y = sfRot.rotY - 0.35;
    earthGroup.rotation.x = 0.18;
    scene.add(earthGroup);

    // 2. Night-Lights Earth Sphere
    let activeNightTex = buildNightCityLightsTexture();
    const earthGeo = new THREE.SphereGeometry(1, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: activeNightTex,
      roughness: 0.65,
      metalness: 0.14,
      bumpScale: 0.04,
      emissive: new THREE.Color(0x092420),
      emissiveIntensity: 0.48,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const disposables: Array<{ dispose: () => void }> = [
      starGeo,
      starMat,
      earthGeo,
      earthMat,
    ];

    // Upgrade night texture with real NASA earth landmass contours once loaded
    const imgLoader = new THREE.ImageLoader();
    imgLoader.load("/textures/earth-albedo.jpg", (img) => {
      const upgraded = buildNightCityLightsTexture(img);
      activeNightTex.dispose();
      activeNightTex = upgraded;
      earthMat.map = upgraded;
      earthMat.needsUpdate = true;
    });

    const texLoader = new THREE.TextureLoader();
    let bumpTex: THREE.Texture | null = null;
    texLoader.load("/textures/earth-bump.jpg", (tex) => {
      bumpTex = tex;
      earthMat.bumpMap = tex;
      earthMat.needsUpdate = true;
    });

    // Subtle Orbital Cloud Veil
    const cloudGeo = new THREE.SphereGeometry(1.016, 48, 48);
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.032,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthGroup.add(cloudMesh);
    disposables.push(cloudGeo, cloudMat);

    // 3. Emerald-Teal Atmospheric Fresnel Halo
    const atmosphereUniforms = { uBoost: { value: 0.0 } };
    const atmosphereGeo = new THREE.SphereGeometry(1.155, 64, 64);
    const atmosphereMat = new THREE.ShaderMaterial({
      uniforms: atmosphereUniforms,
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    scene.add(atmosphereMesh);
    disposables.push(atmosphereGeo, atmosphereMat);

    // 4. Primary SF <-> Mekong Emerald Bridge Arc (Beat 4: 8.5s -> 13.0s)
    const sfVec = latLngToVector3(SF_COORDS[0], SF_COORDS[1], 1.012);
    const mekongVec = latLngToVector3(MEKONG_COORDS[0], MEKONG_COORDS[1], 1.012);
    const sfMekongDist = sfVec.distanceTo(mekongVec);
    const sfMekongMid = sfVec
      .clone()
      .add(mekongVec)
      .multiplyScalar(0.5)
      .normalize()
      .multiplyScalar(1.0 + sfMekongDist * 0.42);
    const sfMekongCurve = new THREE.QuadraticBezierCurve3(
      sfVec,
      sfMekongMid,
      mekongVec
    );
    const sfMekongGeo = new THREE.TubeGeometry(sfMekongCurve, 64, 0.0085, 8, false);
    const sfMekongMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.0,
    });
    const sfMekongTube = new THREE.Mesh(sfMekongGeo, sfMekongMat);
    earthGroup.add(sfMekongTube);

    const sfMekongBeadGeo = new THREE.SphereGeometry(0.026, 14, 14);
    const sfMekongBeadMat = new THREE.MeshBasicMaterial({
      color: 0xa7f3d0,
      transparent: true,
      opacity: 0.0,
    });
    const sfMekongBead = new THREE.Mesh(sfMekongBeadGeo, sfMekongBeadMat);
    earthGroup.add(sfMekongBead);
    disposables.push(sfMekongGeo, sfMekongMat, sfMekongBeadGeo, sfMekongBeadMat);

    // SF & Mekong Beacon Dots
    const makeBeacon = (pos: THREE.Vector3, colorHex: number) => {
      const geo = new THREE.SphereGeometry(0.024, 14, 14);
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      earthGroup.add(mesh);
      disposables.push(geo, mat);
      return mat;
    };
    const sfBeaconMat = makeBeacon(sfVec, 0x38bdf8);
    const mekongBeaconMat = makeBeacon(mekongVec, 0x10b981);

    // 5. Global Network Ignition Arcs (Beat 5: 13.0s -> 16.0s)
    interface GlobalArcItem {
      curve: THREE.QuadraticBezierCurve3;
      geo: THREE.TubeGeometry;
      mat: THREE.MeshBasicMaterial;
      bead: THREE.Mesh;
      beadMat: THREE.MeshBasicMaterial;
      delay: number;
      speed: number;
    }

    const globalArcs: GlobalArcItem[] = [];
    let arcOrder = 0;

    FIELD_REGIONS.forEach((region) => {
      const start = latLngToVector3(
        region.coordinates[0],
        region.coordinates[1],
        1.011
      );
      region.connectedHubIds.forEach((hubId) => {
        const hub = RESEARCH_HUBS.find((h) => h.id === hubId);
        if (!hub) return;
        const end = latLngToVector3(hub.coordinates[0], hub.coordinates[1], 1.011);
        const dist = start.distanceTo(end);
        const mid = start
          .clone()
          .add(end)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(1.0 + dist * 0.36);

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const geo = new THREE.TubeGeometry(curve, 44, 0.0055, 6, false);
        const mat = new THREE.MeshBasicMaterial({
          color: arcOrder % 2 === 0 ? 0x10b981 : 0x0ea5e9,
          transparent: true,
          opacity: 0,
        });
        const tube = new THREE.Mesh(geo, mat);
        earthGroup.add(tube);

        const beadGeo = new THREE.SphereGeometry(0.017, 10, 10);
        const beadMat = new THREE.MeshBasicMaterial({
          color: 0xd1fae5,
          transparent: true,
          opacity: 0,
        });
        const bead = new THREE.Mesh(beadGeo, beadMat);
        earthGroup.add(bead);

        disposables.push(geo, mat, beadGeo, beadMat);
        globalArcs.push({
          curve,
          geo,
          mat,
          bead,
          beadMat,
          delay: arcOrder * 0.14,
          speed: 0.42 + (arcOrder % 3) * 0.09,
        });
        arcOrder += 1;
      });
    });

    // Global Hub & Field Pulse Nodes
    const globalNodeMats: THREE.MeshBasicMaterial[] = [];
    [...FIELD_REGIONS, ...RESEARCH_HUBS].forEach((loc) => {
      const p = latLngToVector3(loc.coordinates[0], loc.coordinates[1], 1.013);
      const geo = new THREE.SphereGeometry(0.02, 12, 12);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(p);
      earthGroup.add(mesh);
      disposables.push(geo, mat);
      globalNodeMats.push(mat);
    });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 280);
      const h = Math.max(entry.contentRect.height, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const mekongRot = latLngToRotation(MEKONG_COORDS[0], MEKONG_COORDS[1]);
    let rafId = 0;

    const renderFrame = () => {
      const t = timeRef.current;

      // ---- 6-BEAT CONTINUOUS CAMERA & EARTH CHOREOGRAPHY ----
      let targetZ = orbitalZ;
      let targetFov = 42;
      const rotSpeedFactor = 0.06;

      if (t < 2.5) {
        // Beat 1: The Dark Planet rotating quietly in deep space
        const p = t / 2.5;
        earthGroup.rotation.y = sfRot.rotY - 0.55 + p * 0.28;
        earthGroup.rotation.x = 0.18;
        targetZ = orbitalZ + 0.25 - p * 0.25;
      } else if (t < 5.5) {
        // Beat 2: Infinite Exponential Dive into San Francisco (37.77°N, 122.41°W)
        const dive = easeInExpo(clamp01((t - 2.5) / 1.25));
        earthGroup.rotation.y = shortestAngleLerp(earthGroup.rotation.y, sfRot.rotY, 0.14);
        earthGroup.rotation.x += (sfRot.rotX - earthGroup.rotation.x) * 0.14;
        targetZ = orbitalZ - dive * (orbitalZ - 1.07);
        targetFov = 42 + dive * 18;
      } else if (t < 8.5) {
        // Beat 3: Held deep inside SF screen cutaway
        earthGroup.rotation.y = sfRot.rotY;
        earthGroup.rotation.x = sfRot.rotX;
        targetZ = 1.07;
        targetFov = 54;
      } else if (t < 13.0) {
        // Beat 4: Pull out -> SF <-> Mekong Emerald Beam -> Dive into Mekong
        const lt = t - 8.5; // 0..4.5
        if (lt < 1.35) {
          // Zoom out from SF & pan slightly across Pacific
          const outP = easeOutExpo(lt / 1.35);
          targetZ = 1.07 + outP * (orbitalZ - 1.07);
          targetFov = 54 - outP * 12;
          const midRotY = shortestAngleLerp(sfRot.rotY, mekongRot.rotY, outP * 0.45);
          earthGroup.rotation.y = midRotY;
          earthGroup.rotation.x = sfRot.rotX + (mekongRot.rotX - sfRot.rotX) * outP * 0.45;
        } else if (lt < 2.35) {
          // Pan across Pacific & Dive into Mekong (10.04°N, 105.74°E)
          const diveP = easeInExpo((lt - 1.35) / 1.0);
          earthGroup.rotation.y = shortestAngleLerp(
            earthGroup.rotation.y,
            mekongRot.rotY,
            0.14
          );
          earthGroup.rotation.x += (mekongRot.rotX - earthGroup.rotation.x) * 0.14;
          targetZ = orbitalZ - diveP * (orbitalZ - 1.07);
          targetFov = 42 + diveP * 18;
        } else {
          // Held inside Mekong scene
          earthGroup.rotation.y = mekongRot.rotY;
          earthGroup.rotation.x = mekongRot.rotX;
          targetZ = 1.07;
          targetFov = 54;
        }
      } else if (t < 16.0) {
        // Beat 5: Global Network Ignition (wide rotating overview)
        const lt = t - 13.0; // 0..3.0
        const outP = easeOutExpo(clamp01(lt / 0.95));
        targetZ = 1.07 + outP * (orbitalZ + 0.1 - 1.07);
        targetFov = 54 - outP * 12;
        const spin = prefersReducedMotion ? 0.04 : lt * 0.24;
        earthGroup.rotation.y = mekongRot.rotY + spin;
        earthGroup.rotation.x = mekongRot.rotX + (0.22 - mekongRot.rotX) * outP;
      } else {
        // Beat 6: Earth Surge & Whiteout Bloom (16.0s -> 18.0s)
        const lt = clamp01((t - 16.0) / 2.0);
        const surge = easeInExpo(lt);
        targetZ = orbitalZ + 0.1 - surge * (orbitalZ + 0.1 - 0.48);
        targetFov = 42 + surge * 26;
        earthGroup.rotation.y += prefersReducedMotion ? 0.002 : 0.006 + surge * 0.018;
      }

      camera.position.z += (targetZ - camera.position.z) * (rotSpeedFactor * 4.5);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * 0.22;
        camera.updateProjectionMatrix();
      }

      // ---- BEACONS & ARC VISIBILITY ----
      const sfActive = smoothstep(2.4, 3.0, t);
      sfBeaconMat.opacity = sfActive;

      const bridgeP = smoothstep(8.7, 9.75, t);
      const bridgeFade = 1 - smoothstep(16.6, 17.6, t);
      sfMekongMat.opacity = bridgeP * 0.92 * bridgeFade;
      sfMekongBeadMat.opacity = bridgeP * bridgeFade;
      mekongBeaconMat.opacity = smoothstep(9.0, 9.6, t) * bridgeFade;

      if (bridgeP > 0) {
        const travel = ((t - 8.7) * 0.72) % 1;
        sfMekongBead.position.copy(sfMekongCurve.getPointAt(travel));
        // Draw-on effect via drawRange
        const totalIdx = sfMekongGeo.index ? sfMekongGeo.index.count : 0;
        if (totalIdx > 0) {
          sfMekongGeo.setDrawRange(0, Math.floor(totalIdx * bridgeP));
        }
      }

      // Global Network Ignition (Beat 5 onwards)
      const netBase = t >= 13.2 ? 1 : 0;
      globalArcs.forEach((arc) => {
        const ignite = netBase ? smoothstep(13.25 + arc.delay, 14.0 + arc.delay, t) : 0;
        arc.mat.opacity = ignite * 0.72 * bridgeFade;
        arc.beadMat.opacity = ignite * bridgeFade;
        if (ignite > 0) {
          const totalIdx = arc.geo.index ? arc.geo.index.count : 0;
          if (totalIdx > 0) {
            arc.geo.setDrawRange(0, Math.floor(totalIdx * ignite));
          }
          const bt = ((t - 13.2) * arc.speed + arc.delay) % 1;
          arc.bead.position.copy(arc.curve.getPointAt(bt));
        }
      });

      const nodesOp = smoothstep(13.2, 14.1, t) * bridgeFade;
      globalNodeMats.forEach((mat) => {
        mat.opacity = nodesOp * 0.92;
      });

      // Beat 6 Earth Core / Atmosphere Bloom Boost
      const bloomBoost = easeInOutCubic(smoothstep(16.0, 17.6, t));
      atmosphereUniforms.uBoost.value = bloomBoost;
      earthMat.emissiveIntensity = 0.48 + bloomBoost * 2.2;
      cloudMesh.rotation.y = t * 0.03;
      stars.rotation.y = t * 0.018;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      activeNightTex.dispose();
      bumpTex?.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [timeRef]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
