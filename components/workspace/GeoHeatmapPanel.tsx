"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Flame, LocateFixed, MapPin } from "lucide-react";
import { FIELD_REGIONS, getRegionById } from "@/lib/clarifield-seed";
import type { EvidenceSample, Project, RegionId } from "@/lib/clarifield-types";
import { useClarifield } from "@/lib/clarifield-context";
import type {
  MapGeofenceCircle,
  MapRegionPin,
  MapSamplePin,
} from "@/components/maps/RealCorridorMap";

const RealCorridorMap = dynamic(
  () => import("@/components/maps/RealCorridorMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] w-full animate-pulse rounded-2xl bg-[#091520]" />
    ),
  }
);

type FocusId = "global" | "sea" | RegionId;

export default function GeoHeatmapPanel({
  samples,
  projects = [],
}: {
  samples: EvidenceSample[];
  projects?: Project[];
}) {
  const { setExpandedSampleId } = useClarifield();
  const [focus, setFocus] = useState<FocusId>("sea");
  const [showHeat, setShowHeat] = useState(true);
  const [showGeofence, setShowGeofence] = useState(true);

  const focusedRegion =
    focus === "global" || focus === "sea" ? null : getRegionById(focus);

  const seaRegionIds = useMemo(
    () =>
      new Set(
        FIELD_REGIONS.filter((r) =>
          ["VN", "ID", "PH", "TH"].includes(r.countryCode)
        ).map((r) => r.id)
      ),
    []
  );

  const visibleSamples = useMemo(() => {
    if (focus === "global") return samples;
    if (focus === "sea") {
      return samples.filter((s) => seaRegionIds.has(s.regionId));
    }
    return samples.filter((s) => s.regionId === focus);
  }, [focus, samples, seaRegionIds]);

  const mapView: { center: [number, number]; zoom: number } = focusedRegion
    ? {
        center: [focusedRegion.coordinates[0], focusedRegion.coordinates[1]],
        zoom: 10,
      }
    : focus === "sea"
      ? { center: [10.5, 111.5], zoom: 4 }
      : { center: [14, 30], zoom: 2 };

  const regionPins: MapRegionPin[] = useMemo(() => {
    return FIELD_REGIONS.filter((r) =>
      focus === "sea" ? seaRegionIds.has(r.id) : true
    ).map((r) => {
      const hasLiveStudy = projects.some(
        (p) => p.regionId === r.id && p.status === "ACTIVE"
      );
      return {
        id: r.id,
        label: r.name.split(" ")[0] === "West" ? "Kalimantan" : r.name.split(" ")[0],
        subLabel: `${r.subRegion}, ${r.country}`,
        lat: r.coordinates[0],
        lng: r.coordinates[1],
        scouts: r.activeCollectors,
        currency: r.localCurrency,
        isLive: hasLiveStudy,
        isActive: focus === r.id,
      };
    });
  }, [focus, projects, seaRegionIds]);

  const geofenceCircles: MapGeofenceCircle[] = useMemo(() => {
    if (!showGeofence) return [];
    const targetRegions = focusedRegion
      ? [focusedRegion]
      : FIELD_REGIONS.filter((r) =>
          focus === "sea" ? seaRegionIds.has(r.id) : true
        );
    return targetRegions.map((r) => {
      const hasLiveStudy = projects.some(
        (p) => p.regionId === r.id && p.status === "ACTIVE"
      );
      return {
        id: `gf-${r.id}`,
        lat: r.coordinates[0],
        lng: r.coordinates[1],
        radiusMeters: focusedRegion ? 4500 : hasLiveStudy ? 180000 : 120000,
        color: hasLiveStudy ? "#D4F257" : "#34D399",
        fillColor: hasLiveStudy ? "#D4F257" : "#10B981",
        fillOpacity: focusedRegion ? 0.16 : 0.1,
        dashArray: hasLiveStudy ? undefined : "6 5",
        label: `${r.name} geofence (${r.activeCollectors} scouts)`,
      };
    });
  }, [focus, focusedRegion, projects, seaRegionIds, showGeofence]);

  const samplePins: MapSamplePin[] = useMemo(() => {
    return visibleSamples.map((s) => ({
      id: s.id,
      label: s.id.replace("EVD-", ""),
      lat: s.gps.lat,
      lng: s.gps.lng,
      status:
        s.stage === "QUARANTINED"
          ? "FLAGGED"
          : s.stage === "CERTIFIED"
            ? "CERTIFIED"
            : "PENDING",
      accuracyMeters: s.gps.accuracyMeters,
      showHeat,
    }));
  }, [showHeat, visibleSamples]);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#0C261C]/12 bg-[#0F2231] p-5 text-[#EEF5FA] shadow-xl sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6EE7EE]">
            <Flame className="h-4 w-4 text-[#D4F257]" aria-hidden="true" />
            Live Field Map &amp; Coverage
          </span>
          <h3 className="font-display mt-0.5 text-xl font-extrabold">
            {focusedRegion
              ? `${focusedRegion.name}, ${focusedRegion.country}`
              : focus === "sea"
                ? "Southeast Asia Active Corridors"
                : "Global Field Network Map"}
          </h3>
        </div>

        {/* Layer toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHeat((v) => !v)}
            className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
              showHeat
                ? "bg-[#D4F257] text-[#0C261C]"
                : "border border-white/20 text-white/75"
            }`}
          >
            Heatmap
          </button>
          <button
            type="button"
            onClick={() => setShowGeofence((v) => !v)}
            className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
              showGeofence
                ? "bg-[#6EE7EE] text-[#0F2231]"
                : "border border-white/20 text-white/75"
            }`}
          >
            Geofence
          </button>
        </div>
      </div>

      {/* Corridor zoom pills */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFocus("global")}
          className={`min-h-[34px] rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
            focus === "global"
              ? "bg-white text-[#0F2231]"
              : "bg-white/10 text-white/85 hover:bg-white/20"
          }`}
        >
          All Global ({samples.length})
        </button>
        <button
          type="button"
          onClick={() => setFocus("sea")}
          className={`min-h-[34px] rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer ${
            focus === "sea"
              ? "bg-[#D4F257] text-[#0C261C]"
              : "bg-white/10 text-white/85 hover:bg-white/20"
          }`}
        >
          Southeast Asia ({samples.filter((s) => seaRegionIds.has(s.regionId)).length})
        </button>
        {FIELD_REGIONS.map((r) => {
          const count = samples.filter((s) => s.regionId === r.id).length;
          const shortName =
            r.id === "nam-tra-my-vietnam"
              ? "Nam Trà My"
              : r.id === "kalimantan-indonesia"
                ? "Kalimantan"
                : r.id === "dak-lak-vietnam"
                  ? "Đắk Lắk"
                  : r.id === "son-la-vietnam"
                    ? "Sơn La"
                    : r.id === "chiang-mai-thailand"
                      ? "Chiang Mai"
                      : r.name.split(" ")[0];
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setFocus(r.id)}
              className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
                focus === r.id
                  ? "bg-white text-[#0F2231]"
                  : "bg-white/10 text-white/85 hover:bg-white/20"
              }`}
            >
              {shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Real OpenStreetMap / CARTO Interactive Map */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/12">
        <RealCorridorMap
          center={mapView.center}
          zoom={mapView.zoom}
          theme="dark"
          heightClassName="h-[340px] sm:h-[390px]"
          regions={regionPins}
          geofenceCircles={geofenceCircles}
          samplePins={samplePins}
          onSelectRegion={(id) => setFocus(id as RegionId)}
          onSelectSample={(id) => setExpandedSampleId(id)}
        />

        {/* Legend bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#071019] px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Verified
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#D4F257]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D4F257]" />
              Pending Review
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-300">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              Flagged / Out of Zone
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-white/65">
            <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
            {samples.length > 0
              ? "Click any pin to inspect voice, photo & GPS"
              : "Click any region hub to zoom in on active scouts"}
          </span>
        </div>
      </div>

      {/* Quick summary strip */}
      {focusedRegion ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/85">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#D4F257]" aria-hidden="true" />
            {focusedRegion.terrainSummary}
          </span>
          <span className="font-mono text-xs text-[#6EE7EE]">
            Median ±{focusedRegion.medianAccuracyMeters}m ·{" "}
            {focusedRegion.activeCollectors} scouts · {focusedRegion.localCurrency}
          </span>
        </div>
      ) : null}
    </div>
  );
}
