"use client";

import { useEffect, useMemo, useRef } from "react";
import createGlobe, { type Arc, type Marker } from "cobe";
import { FIELD_REGIONS, RESEARCH_HUBS } from "@/lib/clarifield-seed";
import type { RegionId } from "@/lib/clarifield-types";

interface GlobalNetworkGlobeProps {
  focusedRegionId: RegionId | "all";
  activeArcCount: number;
}

export default function GlobalNetworkGlobe({
  focusedRegionId,
  activeArcCount,
}: GlobalNetworkGlobeProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Transient animation & pointer refs (never stored in React state to avoid re-renders)
  const phiRef = useRef<number>(0.65);
  const thetaRef = useRef<number>(0.18);
  const pointerDownXRef = useRef<number | null>(null);
  const dragOffsetRef = useRef<number>(0);
  const focusedRegionRef = useRef<RegionId | "all">(focusedRegionId);

  useEffect(() => {
    focusedRegionRef.current = focusedRegionId;
  }, [focusedRegionId]);

  const markers = useMemo<Marker[]>(() => {
    const fieldMarkers: Marker[] = FIELD_REGIONS.map((region) => ({
      id: region.id,
      location: region.coordinates,
      size: focusedRegionId === region.id ? 0.095 : 0.068,
      // Emerald #10B981
      color: [0.063, 0.725, 0.506],
    }));

    const hubMarkers: Marker[] = RESEARCH_HUBS.map((hub) => ({
      id: hub.id,
      location: hub.coordinates,
      size: 0.055,
      // Crisp ice-slate hub beacon
      color: [0.85, 0.92, 0.97],
    }));

    return [...fieldMarkers, ...hubMarkers];
  }, [focusedRegionId]);

  const allArcs = useMemo<Arc[]>(() => {
    const result: Arc[] = [];
    for (const region of FIELD_REGIONS) {
      for (const hubId of region.connectedHubIds) {
        const hub = RESEARCH_HUBS.find((item) => item.id === hubId);
        if (hub) {
          result.push({
            id: `${region.id}-${hub.id}`,
            from: region.coordinates,
            to: hub.coordinates,
            color:
              focusedRegionId === "all" || focusedRegionId === region.id
                ? [0.063, 0.725, 0.506]
                : [0.12, 0.35, 0.32],
          });
        }
      }
    }
    return result;
  }, [focusedRegionId]);

  const visibleArcs = useMemo(
    () => allArcs.slice(0, Math.max(1, activeArcCount)),
    [allArcs, activeArcCount]
  );

  const markersRef = useRef<Marker[]>(markers);
  const arcsRef = useRef<Arc[]>(visibleArcs);

  useEffect(() => {
    markersRef.current = markers;
    arcsRef.current = visibleArcs;
  }, [markers, visibleArcs]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let currentSize = Math.max(Math.min(host.clientWidth, host.clientHeight), 280);

    const globe = createGlobe(canvas, {
      devicePixelRatio: dpr,
      width: currentSize,
      height: currentSize,
      phi: phiRef.current,
      theta: thetaRef.current,
      dark: 1,
      diffuse: 1.35,
      mapSamples: 16000,
      mapBrightness: 5.8,
      mapBaseBrightness: 0.06,
      // Restrained natural slate-earth tones (strictly zero purple/violet)
      baseColor: [0.22, 0.28, 0.34],
      markerColor: [0.063, 0.725, 0.506],
      glowColor: [0.05, 0.13, 0.12],
      arcColor: [0.063, 0.725, 0.506],
      arcWidth: 0.65,
      arcHeight: 0.24,
      markerElevation: 0.03,
      markers: markersRef.current,
      arcs: arcsRef.current,
    });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextSize = Math.max(
        Math.min(entry.contentRect.width, entry.contentRect.height),
        260
      );
      currentSize = nextSize;
    });

    resizeObserver.observe(host);

    let rafId = 0;

    const animate = () => {
      const activeFocus = focusedRegionRef.current;

      if (pointerDownXRef.current === null) {
        if (activeFocus === "all") {
          if (!prefersReduced) {
            phiRef.current += 0.0038;
          }
          thetaRef.current += (0.18 - thetaRef.current) * 0.06;
        } else {
          const targetRegion = FIELD_REGIONS.find((r) => r.id === activeFocus);
          if (targetRegion) {
            const targetPhi = targetRegion.globeFocus.phi - dragOffsetRef.current;
            const deltaPhi =
              ((targetPhi - phiRef.current + Math.PI * 3) % (Math.PI * 2)) -
              Math.PI;
            phiRef.current += deltaPhi * 0.075;
            thetaRef.current +=
              (targetRegion.globeFocus.theta - thetaRef.current) * 0.075;
          }
        }
      }

      globe.update({
        width: currentSize,
        height: currentSize,
        phi: phiRef.current + dragOffsetRef.current,
        theta: thetaRef.current,
        markers: markersRef.current,
        arcs: arcsRef.current,
      });

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      globe.destroy();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      onPointerDown={(e) => {
        pointerDownXRef.current = e.clientX;
      }}
      onPointerUp={() => {
        pointerDownXRef.current = null;
      }}
      onPointerLeave={() => {
        pointerDownXRef.current = null;
      }}
      onPointerMove={(e) => {
        if (pointerDownXRef.current !== null) {
          const delta = e.clientX - pointerDownXRef.current;
          pointerDownXRef.current = e.clientX;
          dragOffsetRef.current += delta * 0.0055;
        }
      }}
      className="relative flex aspect-square w-full max-w-[500px] cursor-grab items-center justify-center select-none active:cursor-grabbing"
      role="img"
      aria-label="Interactive 3D globe connecting field collectors in Peru, Vietnam, Kenya, India, and Mexico with global research hubs in Geneva, London, New York, and Singapore"
    >
      {/* Subtle orbital ring frame */}
      <div className="pointer-events-none absolute inset-3 rounded-full border border-emerald-500/15" />
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
