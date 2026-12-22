"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";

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

export default function RealCorridorMap({
  center,
  zoom,
  theme = "light",
  heightClassName = "h-[360px]",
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
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const lastViewRef = useRef<string>("");
  const regionCbRef = useRef(onSelectRegion);
  const sampleCbRef = useRef(onSelectSample);

  useEffect(() => {
    regionCbRef.current = onSelectRegion;
  }, [onSelectRegion]);

  useEffect(() => {
    sampleCbRef.current = onSelectSample;
  }, [onSelectSample]);

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center,
      zoom,
      minZoom: 2,
      maxZoom: 16,
      zoomControl: showZoomControl,
      scrollWheelZoom,
      worldCopyJump: true,
      attributionControl: true,
    });

    const tileUrl =
      theme === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

    const tiles = L.tileLayer(tileUrl, {
      subdomains: "abcd",
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> &copy; <a href="https://carto.com/" target="_blank" rel="noreferrer">CARTO</a>',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileLayerRef.current = tiles;
    overlayLayerRef.current = group;
    lastViewRef.current = `${center[0].toFixed(4)},${center[1].toFixed(4)},${zoom}`;

    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      overlayLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap tile theme if changed dynamically
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const nextUrl =
      theme === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
    tileLayerRef.current?.setUrl(nextUrl);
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

    // 1. Dispatch geodesic arcs
    dispatchArcs.forEach((arc) => {
      const curve = buildCurvedArc(arc.fromLat, arc.fromLng, arc.toLat, arc.toLng);
      L.polyline(curve, {
        color: arc.color ?? "#D4F257",
        weight: 2.4,
        opacity: 0.88,
        dashArray: "7 6",
        interactive: false,
      }).addTo(group);
    });

    // 2. Metric geofence circles
    geofenceCircles.forEach((gf) => {
      const circle = L.circle([gf.lat, gf.lng], {
        radius: gf.radiusMeters,
        color: gf.color ?? "#10B981",
        weight: 2,
        fillColor: gf.fillColor ?? "#10B981",
        fillOpacity: gf.fillOpacity ?? 0.14,
        dashArray: gf.dashArray,
      }).addTo(group);

      if (gf.label) {
        circle.bindTooltip(escapeHtml(gf.label), {
          direction: "top",
          sticky: true,
        });
      }
    });

    // 3. Dispatch hub markers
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

    // 4. Field region markers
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
        ? `<span style="opacity:0.7;font-size:10px;font-weight:600;">${escapeHtml(reg.currency)}</span>`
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

    // 5. Evidence sample pins + thermal glow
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
      } relative w-full overflow-hidden rounded-2xl ${heightClassName} ${className}`}
    >
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
