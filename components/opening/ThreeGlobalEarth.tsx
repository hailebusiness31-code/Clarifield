"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { FIELD_REGIONS, RESEARCH_HUBS } from "@/lib/clarifield-seed";
import type { RegionId } from "@/lib/clarifield-types";

export type GlobeQuickFocus =
  | "global"
  | "cusco-peru"
  | "mekong-vietnam"
  | "rift-valley-kenya";

interface ThreeGlobalEarthProps {
  focusTarget: GlobeQuickFocus;
  onUserInteract?: () => void;
}

function latLngToVector3(
  lat: number,
  lng: number,
  radius: number
): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

/**
 * Target globe group Euler angles [rotX, rotY] that bring a [lat, lng] point
 * directly in front of the camera sitting on +Z.
 */
function latLngToTargetRotation(lat: number, lng: number): {
  rotX: number;
  rotY: number;
} {
  const rotY = ((-lng - 90) * Math.PI) / 180;
  const rotX = (lat * Math.PI) / 180 * 0.75;
  return { rotX, rotY };
}

function createProceduralFallbackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0b1926";
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = "rgba(16, 185, 129, 0.16)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 1024; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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
  varying vec3 vNormal;
  void main() {
    float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.4);
    vec3 emerald = vec3(0.063, 0.725, 0.506);
    vec3 cyan = vec3(0.055, 0.647, 0.914);
    vec3 glow = mix(emerald, cyan, 0.35) * intensity * 1.35;
    gl_FragColor = vec4(glow, clamp(intensity * 1.25, 0.0, 0.92));
  }
`;

export default function ThreeGlobalEarth({
  focusTarget,
  onUserInteract,
}: ThreeGlobalEarthProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const focusTargetRef = useRef<GlobeQuickFocus>(focusTarget);

  useEffect(() => {
    focusTargetRef.current = focusTarget;
  }, [focusTarget]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 280);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const isCompactViewport = width < 520;
    const defaultZ = isCompactViewport ? 3.25 : 2.82;
    const zoomedZ = isCompactViewport ? 2.55 : 2.22;
    camera.position.set(0, 0.06, defaultZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Subtle deep-space telemetry dust (strictly slate/emerald, zero purple)
    const starCount = 260;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      // Deterministic golden-angle spherical distribution
      const k = i + 0.5;
      const phi = Math.acos(1 - (2 * k) / starCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;
      const r = 4.2 + (i % 7) * 0.45;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(starPositions, 3)
    );
    const starMat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.022,
      transparent: true,
      opacity: 0.45,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Lighting rig: Crisp solar key light + emerald atmospheric rim + slate fill
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.85);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xf8fafc, 2.35);
    sunLight.position.set(3.5, 2.1, 3.8);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 1.45);
    rimLight.position.set(-3.8, -1.2, -2.2);
    scene.add(rimLight);

    // Master rotatable Earth group
    const earthGroup = new THREE.Group();
    earthGroup.rotation.y = -0.55;
    earthGroup.rotation.x = 0.14;
    scene.add(earthGroup);

    // 1. Core Earth Sphere with NASA Albedo + Elevation Bump Relief
    const fallbackTex = createProceduralFallbackTexture();
    const earthGeo = new THREE.SphereGeometry(1, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: fallbackTex,
      roughness: 0.62,
      metalness: 0.12,
      bumpScale: 0.045,
      emissive: new THREE.Color(0x051518),
      emissiveIntensity: 0.35,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    const textureLoader = new THREE.TextureLoader();
    let loadedAlbedo: THREE.Texture | null = null;
    let loadedBump: THREE.Texture | null = null;

    textureLoader.load("/textures/earth-albedo.jpg", (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      loadedAlbedo = tex;
      earthMat.map = tex;
      earthMat.needsUpdate = true;
    });

    textureLoader.load("/textures/earth-bump.jpg", (tex) => {
      loadedBump = tex;
      earthMat.bumpMap = tex;
      earthMat.needsUpdate = true;
    });

    // Subtle geodesic latitude/longitude graticule shell
    const graticuleGeo = new THREE.SphereGeometry(1.003, 32, 16);
    const graticuleMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.045,
    });
    const graticuleMesh = new THREE.Mesh(graticuleGeo, graticuleMat);
    earthGroup.add(graticuleMesh);

    // 2. Fresnel Atmospheric Emerald-Teal Glow Halo
    const atmosphereGeo = new THREE.SphereGeometry(1.145, 64, 64);
    const atmosphereMat = new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERTEX_SHADER,
      fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeo, atmosphereMat);
    scene.add(atmosphereMesh);

    // Delicate orbital telemetry ring
    const orbitRingGeo = new THREE.RingGeometry(1.26, 1.266, 96);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.16,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI * 0.42;
    orbitRing.rotation.y = 0.22;
    scene.add(orbitRing);

    // 3. Field Region Beacons (5) & Research Hub Pins (4)
    const disposables: Array<{ dispose: () => void }> = [
      starGeo,
      starMat,
      fallbackTex,
      earthGeo,
      earthMat,
      graticuleGeo,
      graticuleMat,
      atmosphereGeo,
      atmosphereMat,
      orbitRingGeo,
      orbitRingMat,
    ];

    const pulseRings: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      regionId: RegionId;
      phaseOffset: number;
    }> = [];

    FIELD_REGIONS.forEach((region, idx) => {
      const surfacePos = latLngToVector3(
        region.coordinates[0],
        region.coordinates[1],
        1.012
      );

      // Core glowing node
      const dotGeo = new THREE.SphereGeometry(0.024, 16, 16);
      const dotMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.copy(surfacePos);
      earthGroup.add(dot);
      disposables.push(dotGeo, dotMat);

      // Tangent expanding radar ring
      const ringGeo = new THREE.RingGeometry(0.028, 0.044, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(surfacePos);
      ringMesh.lookAt(surfacePos.clone().multiplyScalar(2));
      earthGroup.add(ringMesh);
      disposables.push(ringGeo, ringMat);

      pulseRings.push({
        mesh: ringMesh,
        mat: ringMat,
        regionId: region.id,
        phaseOffset: idx * 0.42,
      });
    });

    RESEARCH_HUBS.forEach((hub) => {
      const hubPos = latLngToVector3(
        hub.coordinates[0],
        hub.coordinates[1],
        1.014
      );
      const hubGeo = new THREE.SphereGeometry(0.02, 14, 14);
      const hubMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
      const hubMesh = new THREE.Mesh(hubGeo, hubMat);
      hubMesh.position.copy(hubPos);
      earthGroup.add(hubMesh);
      disposables.push(hubGeo, hubMat);
    });

    // 4. Elevated 3D Bezier Light Arcs + Traveling Photon Pulses
    const arcPulses: Array<{
      curve: THREE.QuadraticBezierCurve3;
      bead: THREE.Mesh;
      arcMat: THREE.MeshBasicMaterial;
      regionId: RegionId;
      speed: number;
      offset: number;
    }> = [];

    let arcIndex = 0;
    FIELD_REGIONS.forEach((region) => {
      const start = latLngToVector3(
        region.coordinates[0],
        region.coordinates[1],
        1.01
      );

      region.connectedHubIds.forEach((hubId) => {
        const hub = RESEARCH_HUBS.find((h) => h.id === hubId);
        if (!hub) return;

        const end = latLngToVector3(
          hub.coordinates[0],
          hub.coordinates[1],
          1.01
        );

        const distance = start.distanceTo(end);
        const mid = start
          .clone()
          .add(end)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(1.0 + distance * 0.34);

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.0045, 6, false);
        const arcMat = new THREE.MeshBasicMaterial({
          color: arcIndex % 2 === 0 ? 0x10b981 : 0x0ea5e9,
          transparent: true,
          opacity: 0.62,
        });
        const tubeMesh = new THREE.Mesh(tubeGeo, arcMat);
        earthGroup.add(tubeMesh);

        const beadGeo = new THREE.SphereGeometry(0.015, 10, 10);
        const beadMat = new THREE.MeshBasicMaterial({ color: 0xa7f3d0 });
        const bead = new THREE.Mesh(beadGeo, beadMat);
        earthGroup.add(bead);

        disposables.push(tubeGeo, arcMat, beadGeo, beadMat);

        arcPulses.push({
          curve,
          bead,
          arcMat,
          regionId: region.id,
          speed: 0.28 + (arcIndex % 3) * 0.06,
          offset: (arcIndex * 0.19) % 1,
        });
        arcIndex += 1;
      });
    });

    // Pointer / Touch Drag Orbit
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let manualSpinOffsetY = 0;
    let manualSpinOffsetX = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      onUserInteract?.();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      manualSpinOffsetY += dx * 0.006;
      manualSpinOffsetX = Math.max(
        -0.5,
        Math.min(0.5, manualSpinOffsetX + dy * 0.004)
      );
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 240);
      const h = Math.max(entry.contentRect.height, 240);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let clockTime = 0;

    const animate = () => {
      clockTime += prefersReducedMotion ? 0.004 : 0.014;
      const activeFocus = focusTargetRef.current;

      if (activeFocus === "global") {
        if (!isDragging && !prefersReducedMotion) {
          earthGroup.rotation.y += 0.0034;
        } else if (isDragging) {
          earthGroup.rotation.y += manualSpinOffsetY * 0.15;
          manualSpinOffsetY *= 0.8;
        }
        earthGroup.rotation.x +=
          (0.14 + manualSpinOffsetX - earthGroup.rotation.x) * 0.06;
        camera.position.z += (defaultZ - camera.position.z) * 0.06;
      } else {
        const region = FIELD_REGIONS.find((r) => r.id === activeFocus);
        if (region) {
          const { rotX, rotY } = latLngToTargetRotation(
            region.coordinates[0],
            region.coordinates[1]
          );
          const targetY = rotY + manualSpinOffsetY;
          const shortestDeltaY =
            ((targetY - earthGroup.rotation.y + Math.PI * 3) % (Math.PI * 2)) -
            Math.PI;
          earthGroup.rotation.y += shortestDeltaY * 0.075;
          earthGroup.rotation.x +=
            (rotX + manualSpinOffsetX - earthGroup.rotation.x) * 0.075;
          camera.position.z += (zoomedZ - camera.position.z) * 0.07;
        }
      }

      // Animate beacon radar rings
      pulseRings.forEach((item) => {
        const p = (clockTime * 0.9 + item.phaseOffset) % 1;
        const isHighlighted =
          activeFocus === "global" || activeFocus === item.regionId;
        const scale = 1 + p * (isHighlighted ? 2.4 : 1.3);
        item.mesh.scale.setScalar(scale);
        item.mat.opacity = (1 - p) * (isHighlighted ? 0.9 : 0.35);
      });

      // Animate traveling photons along 3D Bezier arcs
      arcPulses.forEach((item) => {
        const t = (clockTime * item.speed + item.offset) % 1;
        const pos = item.curve.getPointAt(t);
        item.bead.position.copy(pos);
        const isHighlighted =
          activeFocus === "global" || activeFocus === item.regionId;
        item.arcMat.opacity = isHighlighted ? 0.78 : 0.2;
        item.bead.visible = isHighlighted;
      });

      orbitRing.rotation.z = clockTime * 0.12;
      stars.rotation.y = clockTime * 0.025;

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      loadedAlbedo?.dispose();
      loadedBump?.dispose();
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    };
  }, [onUserInteract]);

  return (
    <div
      ref={containerRef}
      onClick={(e) => e.stopPropagation()}
      className="relative h-full w-full cursor-grab active:cursor-grabbing"
      role="img"
      aria-label="Interactive Three.js 3D Earth connecting field corridors in Peru, Vietnam, Kenya, India, and Mexico to global research hubs"
    />
  );
}
