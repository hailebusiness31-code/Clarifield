"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Flame, LocateFixed, MapPin } from "lucide-react";
import { FIELD_REGIONS, getRegionById } from "@/lib/clarifield-seed";
import type { EvidenceSample, Project, RegionId } from "@/lib/clarifield-types";
import { useClarifield } from "@/lib/clarifield-context";

type FocusId = "global" | "sea" | RegionId;

// Equirectangular projection into a crisp 820x360 world frame
function projectGlobal(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng + 180) / 360) * 820;
  const y = ((90 - lat) / 180) * 360;
  return { x, y };
}

// Local parcel offset around the focused corridor center
function projectLocal(
  lat: number,
  lng: number,
  centerLat: number,
  centerLng: number
): { x: number; y: number } {
  const dx = (lng - centerLng) * 1400;
  const dy = (centerLat - lat) * 1400;
  return {
    x: Math.max(85, Math.min(735, 410 + dx)),
    y: Math.max(60, Math.min(300, 180 + dy)),
  };
}

export default function GeoHeatmapPanel({
  samples,
  projects = [],
}: {
  samples: EvidenceSample[];
  projects?: Project[];
}) {
  const { setExpandedSampleId } = useClarifield();
  const [focus, setFocus] = useState<FocusId>("global");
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
    if (focus === "sea") return samples.filter((s) => seaRegionIds.has(s.regionId));
    return samples.filter((s) => s.regionId === focus);
  }, [focus, samples, seaRegionIds]);

  const plotted = useMemo(() => {
    return visibleSamples.map((s) => {
      const pt = focusedRegion
        ? projectLocal(
            s.gps.lat,
            s.gps.lng,
            focusedRegion.coordinates[0],
            focusedRegion.coordinates[1]
          )
        : projectGlobal(s.gps.lat, s.gps.lng);
      return { sample: s, ...pt };
    });
  }, [focusedRegion, visibleSamples]);

  return (
    <div className="overflow-hidden rounded-3xl border border-[#0C261C]/12 bg-[#0F2231] p-5 text-[#EEF5FA] shadow-xl sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7EE]">
            <Flame className="h-4 w-4 text-[#D4F257]" aria-hidden="true" />
            Geographic Coverage &amp; Heatmap
          </span>
          <h3 className="font-display mt-0.5 text-lg font-extrabold">
            {focusedRegion
              ? `${focusedRegion.name}, ${focusedRegion.country}`
              : focus === "sea"
                ? "Southeast Asia Flagship Corridors"
                : "Global Field Corridor Distribution"}
          </h3>
        </div>

        {/* Layer toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHeat((v) => !v)}
            className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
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
            className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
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
          className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
            focus === "global"
              ? "bg-white text-[#0F2231]"
              : "bg-white/10 text-white/80 hover:bg-white/20"
          }`}
        >
          All Global ({samples.length})
        </button>
        <button
          type="button"
          onClick={() => setFocus("sea")}
          className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
            focus === "sea"
              ? "bg-[#D4F257] text-[#0C261C]"
              : "bg-white/10 text-white/80 hover:bg-white/20"
          }`}
        >
          SEA ({samples.filter((s) => seaRegionIds.has(s.regionId)).length})
        </button>
        {FIELD_REGIONS.map((r) => {
          const count = samples.filter((s) => s.regionId === r.id).length;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setFocus(r.id)}
              className={`min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
                focus === r.id
                  ? "bg-white text-[#0F2231]"
                  : "bg-white/10 text-white/80 hover:bg-white/20"
              }`}
            >
              {r.name.split(" ")[0]} {r.name.split(" ")[1] === "Trà" ? "Trà My" : ""} ({count})
            </button>
          );
        })}
      </div>

      {/* Interactive SVG Geo-Heatmap Canvas */}
      <div className="relative mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#091520]">
        <svg viewBox="0 0 820 360" className="h-[290px] w-full sm:h-[340px]">
          <defs>
            <radialGradient id="hmLow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.62" />
              <stop offset="60%" stopColor="#10B981" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hmMed" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.65" />
              <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hmHigh" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.72" />
              <stop offset="60%" stopColor="#F43F5E" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle latitude / longitude grid */}
          {[90, 180, 270].map((y) => (
            <line
              key={`h-${y}`}
              x1="0"
              y1={y}
              x2="820"
              y2={y}
              stroke="rgba(110,231,238,0.08)"
              strokeWidth="1"
            />
          ))}
          {[164, 328, 492, 656].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="360"
              stroke="rgba(110,231,238,0.08)"
              strokeWidth="1"
            />
          ))}

          {/* Topographic contour shapes in global/SEA vs local view */}
          {focus === "global" || focus === "sea" ? (
            <g fill="rgba(16,185,129,0.10)" stroke="rgba(110,231,238,0.22)" strokeWidth="1">
              {/* Americas */}
              <path d="M90 60 L215 65 L235 125 L195 160 L155 155 L120 120 Z" />
              <path d="M210 185 L278 200 L292 265 L252 325 L220 275 L205 220 Z" />
              {/* Europe & Africa */}
              <path d="M395 60 L495 55 L515 108 L405 118 Z" />
              <path d="M398 128 L508 135 L525 225 L475 292 L428 240 L402 185 Z" />
              {/* Asia & SE Asia */}
              <path d="M510 55 L715 70 L728 158 L660 202 L585 182 L525 130 Z" />
              {/* Australia */}
              <path d="M645 245 L735 250 L740 305 L655 300 Z" />
            </g>
          ) : (
            <g fill="none" stroke="rgba(110,231,238,0.18)" strokeWidth="1.2">
              <ellipse cx="410" cy="180" rx="220" ry="120" strokeDasharray="6 4" />
              <ellipse cx="410" cy="180" rx="145" ry="78" />
              <ellipse cx="410" cy="180" rx="75" ry="42" />
            </g>
          )}

          {/* Local Geofence Circle */}
          {showGeofence && focusedRegion ? (
            <circle
              cx="410"
              cy="180"
              r="86"
              fill="rgba(16,185,129,0.08)"
              stroke="#34D399"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          ) : null}

          {/* Global & SEA corridor geofence halos & live project targets */}
          {showGeofence && (focus === "global" || focus === "sea")
            ? FIELD_REGIONS.filter((r) =>
                focus === "sea" ? seaRegionIds.has(r.id) : true
              ).map((r) => {
                const pt = projectGlobal(r.coordinates[0], r.coordinates[1]);
                const hasLiveStudy = projects.some(
                  (p) => p.regionId === r.id && p.status === "ACTIVE"
                );
                return (
                  <g key={`gf-${r.id}`}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={hasLiveStudy ? "24" : "16"}
                      fill={hasLiveStudy ? "rgba(212,242,87,0.14)" : "none"}
                      stroke={hasLiveStudy ? "#D4F257" : "rgba(110,231,238,0.32)"}
                      strokeWidth={hasLiveStudy ? "1.8" : "1"}
                      strokeDasharray={hasLiveStudy ? undefined : "3 3"}
                    />
                    {hasLiveStudy ? (
                      <text
                        x={pt.x}
                        y={pt.y + 34}
                        textAnchor="middle"
                        fill="#D4F257"
                        fontSize="9"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        LIVE
                      </text>
                    ) : null}
                  </g>
                );
              })
            : null}

          {/* Thermal Density Heatmap Layer */}
          {showHeat
            ? plotted.map(({ sample, x, y }) => {
                const grad =
                  sample.stage === "QUARANTINED" ||
                  sample.riskTriage.riskLevel === "High"
                    ? "url(#hmHigh)"
                    : sample.riskTriage.riskLevel === "Medium"
                      ? "url(#hmMed)"
                      : "url(#hmLow)";
                return (
                  <circle
                    key={`heat-${sample.id}`}
                    cx={x}
                    cy={y}
                    r={focusedRegion ? 68 : 44}
                    fill={grad}
                  />
                );
              })
            : null}

          {/* Clickable GPS Evidence Pins */}
          {plotted.map(({ sample, x, y }) => {
            const color =
              sample.stage === "QUARANTINED"
                ? "#FB7185"
                : sample.stage === "CERTIFIED"
                  ? "#34D399"
                  : "#D4F257";
            return (
              <g
                key={sample.id}
                onClick={() => setExpandedSampleId(sample.id)}
                className="cursor-pointer"
              >
                <motion.circle
                  cx={x}
                  cy={y}
                  r={focusedRegion ? 12 : 9}
                  fill={color}
                  fillOpacity="0.22"
                  animate={{ r: focusedRegion ? [10, 17, 10] : [7, 13, 7] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={focusedRegion ? 6 : 5}
                  fill={color}
                  stroke="#091520"
                  strokeWidth="1.8"
                />
                <text
                  x={x}
                  y={y - 12}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={focusedRegion ? "11" : "9.5"}
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {sample.id.replace("EVD-", "")}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Legend bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#071019] px-4 py-2.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Certified
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#D4F257]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D4F257]" />
              Pending Review
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-300">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              Flagged / Out-of-Zone
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-white/60">
            <LocateFixed className="h-3 w-3" aria-hidden="true" />
            {samples.length > 0
              ? "Click any pin to inspect 6-part proof"
              : "Target corridor halos light up LIVE as studies publish"}
          </span>
        </div>
      </div>

      {/* Quick summary strip */}
      {focusedRegion ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#D4F257]" aria-hidden="true" />
            {focusedRegion.terrainSummary}
          </span>
          <span className="font-mono text-[11px] text-[#6EE7EE]">
            Median ±{focusedRegion.medianAccuracyMeters}m ·{" "}
            {focusedRegion.activeCollectors} scouts
          </span>
        </div>
      ) : null}
    </div>
  );
}
