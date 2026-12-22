"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { Hand, Lock } from "lucide-react";

export interface MapRegionPin {
  id: string;
  label: string;
  subLabel?: string;
  lat: number;
  lng: number;
  badge?: string;
  scouts?: number;
  currency?: string;
  isLive?: boolean;
  isActive?: boolean;
}

export interface MapGeofenceCircle {
  id: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  color?: string;
  fillColor?: string;
  fillOpacity?: number;
  dashArray?: string;
  label?: string;
}

export interface MapSamplePin {
  id: string;
  label: string;
  lat: number;
  lng: number;
  status: "CERTIFIED" | "PENDING" | "FLAGGED";
  accuracyMeters?: number;
  showHeat?: boolean;
}

export interface MapDispatchArc {
  id: string;
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  color?: string;
}

interface RealCorridorMapProps {
  center: [number, number];
  zoom: number;
  theme?: "light" | "dark";
  heightClassName?: string;
  regions?: ReadonlyArray<MapRegionPin>;
  geofenceCircles?: ReadonlyArray<MapGeofenceCircle>;
  samplePins?: ReadonlyArray<MapSamplePin>;
  dispatchArcs?: ReadonlyArray<MapDispatchArc>;
  hubMarkers?: ReadonlyArray<{ id: string; label: string; lat: number; lng: number }>;
  scrollWheelZoom?: boolean;
  showZoomControl?: boolean;
  onSelectRegion?: (id: string) => void;
  onSelectSample?: (id: string) => void;
  className?: string;
}

const ESRI_LIGHT_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}";
const ESRI_DARK_BASE_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
const ESRI_DARK_REF_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
const OSM_FALLBACK_URL =
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

function buildCurvedArc(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
  steps = 26
): [number, number][] {
  const pts: [number, number][] = [];
  const dLat = toLat - fromLat;
  const dLng = toLng - fromLng;
  const dist = Math.sqrt(dLat * dLat + dLng * dLng);
  const arch = Math.min(22, Math.max(4, dist * 0.16));

  const midLat = (fromLat + toLat) / 2 + arch;
  const midLng = (fromLng + toLng) / 2;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * fromLat + 2 * inv * t * midLat + t * t * toLat;
    const lng = inv * inv * fromLng + 2 * inv * t * midLng + t * t * toLng;
    pts.push([lat, lng]);
  }
  return pts;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function addBasemapLayers(
  map: L.Map,
  targetTheme: "light" | "dark",
  existingLayers: L.TileLayer[],
  switchedRef: React.MutableRefObject<boolean>
): L.TileLayer[] {
  existingLayers.forEach((layer) => map.removeLayer(layer));

  const nextLayers: L.TileLayer[] = [];
  let errorCount = 0;

  const handleTileError = () => {
    errorCount += 1;
    if (errorCount > 4 && !switchedRef.current) {
      switchedRef.current = true;
      nextLayers.forEach((layer) => map.removeLayer(layer));
      const fallback = L.tileLayer(OSM_FALLBACK_URL, {
        maxZoom: 18,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      }).addTo(map);
      nextLayers.length = 0;
      nextLayers.push(fallback);
    }
  };

  if (targetTheme === "dark") {
    const base = L.tileLayer(ESRI_DARK_BASE_URL, {
      maxZoom: 16,
      attribution:
        'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a>, USGS, OpenStreetMap',
    }).addTo(map);
    const labels = L.tileLayer(ESRI_DARK_REF_URL, {
      maxZoom: 16,
      pane: "tilePane",
    }).addTo(map);
    base.on("tileerror", handleTileError);
    nextLayers.push(base, labels);
  } else {
    const topo = L.tileLayer(ESRI_LIGHT_URL, {
      maxZoom: 18,
      attribution:
        'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">Esri</a>, USGS, OpenStreetMap',
    }).addTo(map);
    topo.on("tileerror", handleTileError);
    nextLayers.push(topo);
  }

  return nextLayers;
}

export default function RealCorridorMap({
  center,
  zoom,
  theme = "light",
  heightClassName = "h-[300px] sm:h-[380px]",
  regions = [],
  geofenceCircles = [],
  samplePins = [],
  dispatchArcs = [],
  hubMarkers = [],
  scrollWheelZoom = false,
  showZoomControl = true,
  onSelectRegion,
  onSelectSample,
  className = "",
}: RealCorridorMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayersRef = useRef<L.TileLayer[]>([]);
  const fallbackSwitchedRef = useRef<boolean>(false);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const lastViewRef = useRef<string>("");
  const regionCbRef = useRef(onSelectRegion);
  const sampleCbRef = useRef(onSelectSample);

  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [mobileDragUnlocked, setMobileDragUnlocked] = useState(false);

  useEffect(() => {
    regionCbRef.current = onSelectRegion;
  }, [onSelectRegion]);

  useEffect(() => {
    sampleCbRef.current = onSelectSample;
  }, [onSelectSample]);

  // Initialize Leaflet map once with zero-API-key Esri basemaps and mobile-safe scroll lock
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    setIsMobileViewport(isMobile);

    const map = L.map(el, {
      center,
      zoom,
      minZoom: 2,
      maxZoom: 16,
      zoomControl: showZoomControl,
      scrollWheelZoom,
      dragging: !isMobile,
      worldCopyJump: true,
      attributionControl: true,
    });

    fallbackSwitchedRef.current = false;
    tileLayersRef.current = addBasemapLayers(
      map,
      theme,
      [],
      fallbackSwitchedRef
    );

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    overlayLayerRef.current = group;
    lastViewRef.current = `${center[0].toFixed(4)},${center[1].toFixed(4)},${zoom}`;

    const rafId = window.requestAnimationFrame(() => {
      map.invalidateSize({ animate: false });
    });
    const timerId = window.setTimeout(() => {
      map.invalidateSize({ animate: false });
    }, 240);

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    resizeObserver.observe(el);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          map.invalidateSize({ animate: false });
        }
      },
      { threshold: 0.1 }
    );
    intersectionObserver.observe(el);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayersRef.current = [];
      overlayLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toggle mobile single-finger drag so vertical page scroll never traps
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isMobileViewport) return;
    if (mobileDragUnlocked) {
      map.dragging.enable();
    } else {
      map.dragging.disable();
    }
  }, [isMobileViewport, mobileDragUnlocked]);

  // Swap Esri tile theme if changed dynamically
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    fallbackSwitchedRef.current = false;
    tileLayersRef.current = addBasemapLayers(
      map,
      theme,
      tileLayersRef.current,
      fallbackSwitchedRef
    );
  }, [theme]);

  // Smooth flyTo when center or zoom changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const key = `${center[0].toFixed(4)},${center[1].toFixed(4)},${zoom}`;
    if (lastViewRef.current === key) return;
    lastViewRef.current = key;
    map.flyTo(center, zoom, { duration: 0.85 });
  }, [center, zoom]);

  // Render overlays (geofences, dispatch arcs, hub markers, region pins, sample pins)
  useEffect(() => {
    const group = overlayLayerRef.current;
    if (!group) return;
    group.clearLayers();

    dispatchArcs.forEach((arc) => {
      const curve = buildCurvedArc(arc.fromLat, arc.fromLng, arc.toLat, arc.toLng);
      L.polyline(curve, {
        color: arc.color ?? "#D4F257",
        weight: 2.5,
        opacity: 0.9,
        dashArray: "7 6",
        interactive: false,
      }).addTo(group);
    });

    geofenceCircles.forEach((gf) => {
      const circle = L.circle([gf.lat, gf.lng], {
        radius: gf.radiusMeters,
        color: gf.color ?? "#10B981",
        weight: 2.2,
        fillColor: gf.fillColor ?? "#10B981",
        fillOpacity: gf.fillOpacity ?? 0.16,
        dashArray: gf.dashArray,
      }).addTo(group);

      if (gf.label) {
        circle.bindTooltip(escapeHtml(gf.label), {
          direction: "top",
          sticky: true,
        });
      }
    });

    hubMarkers.forEach((hub) => {
      const icon = L.divIcon({
        className: "clarifield-hub-pin",
        html: `<div style="display:flex;align-items:center;gap:5px;white-space:nowrap;transform:translate(-50%,-50%);background:#D4F257;color:#0C261C;font-weight:800;font-size:11px;padding:4px 9px;border-radius:999px;border:2px solid #0C261C;box-shadow:0 6px 18px rgba(0,0,0,0.32);">
          <span style="width:7px;height:7px;border-radius:999px;background:#0C261C;display:inline-block;"></span>
          ${escapeHtml(hub.label)}
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([hub.lat, hub.lng], { icon, interactive: false }).addTo(group);
    });

    regions.forEach((reg) => {
      const isDark = theme === "dark";
      const bg = reg.isActive
        ? "#D4F257"
        : isDark
          ? "rgba(12,38,28,0.92)"
          : "#FFFDF8";
      const fg = reg.isActive ? "#0C261C" : isDark ? "#F5F8F4" : "#0C261C";
      const border = reg.isActive
        ? "#0C261C"
        : reg.isLive
          ? "#D4F257"
          : isDark
            ? "rgba(124,236,197,0.55)"
            : "rgba(12,38,28,0.22)";
      const dot = reg.isLive ? "#10B981" : reg.isActive ? "#0C261C" : "#10B981";
      const badgeHtml = reg.currency
        ? `<span style="opacity:0.75;font-size:10px;font-weight:600;">${escapeHtml(reg.currency)}</span>`
        : "";
      const liveTag = reg.isLive
        ? `<span style="background:#10B981;color:#052e16;font-size:9px;font-weight:800;padding:1px 5px;border-radius:999px;">LIVE</span>`
        : "";

      const icon = L.divIcon({
        className: "clarifield-region-pin",
        html: `<button type="button" style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap;transform:translate(-50%,-50%);background:${bg};color:${fg};border:1.8px solid ${border};border-radius:999px;padding:4px 9px;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,0.24);">
          <span style="width:7px;height:7px;border-radius:999px;background:${dot};display:inline-block;flex-shrink:0;"></span>
          <span>${escapeHtml(reg.label)}</span>
          ${badgeHtml}
          ${liveTag}
        </button>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([reg.lat, reg.lng], { icon }).addTo(group);

      const popupLines = [
        `<strong style="font-size:13px;">${escapeHtml(reg.label)}</strong>`,
        reg.subLabel ? `<div style="color:#475569;margin-top:2px;">${escapeHtml(reg.subLabel)}</div>` : "",
        reg.scouts !== undefined
          ? `<div style="margin-top:4px;font-weight:600;color:#0D7A5F;">${reg.scouts} local scouts${reg.currency ? ` · Paid in ${escapeHtml(reg.currency)}` : ""}</div>`
          : "",
      ]
        .filter(Boolean)
        .join("");

      marker.bindPopup(popupLines);
      marker.on("click", () => {
        regionCbRef.current?.(reg.id);
      });
    });

    samplePins.forEach((pin) => {
      const color =
        pin.status === "FLAGGED"
          ? "#F43F5E"
          : pin.status === "CERTIFIED"
            ? "#10B981"
            : "#D4F257";

      if (pin.showHeat) {
        L.circle([pin.lat, pin.lng], {
          radius: 900,
          color: "transparent",
          fillColor: color,
          fillOpacity: 0.24,
          interactive: false,
        }).addTo(group);
      }

      const icon = L.divIcon({
        className: "clarifield-sample-pin",
        html: `<button type="button" style="display:inline-flex;align-items:center;gap:4px;transform:translate(-50%,-50%);background:${color};color:#0C1720;border:2px solid #091520;border-radius:999px;padding:3px 7px;font-size:10px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.35);">
          ${escapeHtml(pin.label)}
        </button>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([pin.lat, pin.lng], { icon }).addTo(group);
      marker.bindTooltip(
        `${escapeHtml(pin.label)} (${pin.status}${
          pin.accuracyMeters ? `, GPS ±${pin.accuracyMeters}m` : ""
        })`,
        { direction: "top" }
      );
      marker.on("click", () => {
        sampleCbRef.current?.(pin.id);
      });
    });
  }, [dispatchArcs, geofenceCircles, hubMarkers, regions, samplePins, theme]);

  return (
    <div
      className={`clarifield-map ${
        theme === "dark" ? "clarifield-map-dark" : "clarifield-map-light"
      } relative min-h-[260px] w-full overflow-hidden rounded-2xl ${heightClassName} ${className}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {isMobileViewport ? (
        <button
          type="button"
          onClick={() => setMobileDragUnlocked((v) => !v)}
          className={`absolute bottom-2.5 left-2.5 z-[25] inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-md cursor-pointer ${
            mobileDragUnlocked
              ? "bg-[#D4F257] text-[#0C261C]"
              : "border border-white/25 bg-[#0C261C]/88 text-white backdrop-blur-xs"
          }`}
        >
          {mobileDragUnlocked ? (
            <>
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock Scroll</span>
            </>
          ) : (
            <>
              <Hand className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Explore Map</span>
            </>
          )}
        </button>
      ) : null}
    </div>
  );
}
