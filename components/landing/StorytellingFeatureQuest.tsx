"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Download,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Lock,
  MapPin,
  Mic,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
  WifiOff,
} from "lucide-react";
import { useClarifield } from "@/lib/clarifield-context";
import { StackedPhotoDeck, type StackedPhotoItem } from "@/components/ui/stacked-photo-deck";
import {
  FieldClipboardSealIllustration,
  ForensicLoupeStampIllustration,
  OfflineMountainRecorderIllustration,
  PayoutVoucherIllustration,
  TopographicCompassIllustration,
} from "@/components/illustrations/FieldEditorialIllustrations";
import type {
  MapDispatchArc,
  MapGeofenceCircle,
  MapRegionPin,
} from "@/components/maps/RealCorridorMap";
import { EXPO_EASE } from "@/components/ui/interactive-primitives";

const RealCorridorMap = dynamic(
  () => import("@/components/maps/RealCorridorMap"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[380px] w-full animate-pulse rounded-3xl bg-[#0C261C]/10" />
    ),
  }
);

const PAGE_NAV = [
  { id: "step-01", num: "1", label: "Pick Locations" },
  { id: "step-02", num: "2", label: "Build Survey" },
  { id: "step-03", num: "3", label: "GPS & Consent" },
  { id: "step-04", num: "4", label: "Budget & Go Live" },
  { id: "step-05", num: "5", label: "Nearby Studies" },
  { id: "step-06", num: "6", label: "Offline Capture" },
  { id: "step-07", num: "7", label: "Fraud Filter" },
  { id: "step-08", num: "8", label: "Quality Review" },
  { id: "step-09", num: "9", label: "Payout & Exports" },
] as const;

const QUOTA_ROWS = [
  {
    id: "vn",
    name: "Vietnam",
    sub: "Mekong & Quảng Nam",
    pct: 86,
    done: 215,
    goal: 250,
    fx: "VND",
    color: "#0D7A5F",
    lat: 12.6,
    lng: 107.1,
    zoom: 6,
  },
  {
    id: "id",
    name: "Indonesia",
    sub: "Kalimantan & Java",
    pct: 74,
    done: 148,
    goal: 200,
    fx: "IDR",
    color: "#15803D",
    lat: -0.03,
    lng: 109.34,
    zoom: 6,
  },
  {
    id: "ph",
    name: "Philippines",
    sub: "Mindanao Uplands",
    pct: 68,
    done: 102,
    goal: 150,
    fx: "PHP",
    color: "#0E7490",
    lat: 7.87,
    lng: 125.09,
    zoom: 6,
  },
  {
    id: "th",
    name: "Thailand",
    sub: "Chiang Mai Belt",
    pct: 58,
    done: 70,
    goal: 120,
    fx: "THB",
    color: "#B45309",
    lat: 18.79,
    lng: 98.98,
    zoom: 6,
  },
  {
    id: "ke",
    name: "Kenya",
    sub: "Rift Valley",
    pct: 52,
    done: 62,
    goal: 120,
    fx: "KES",
    color: "#0C261C",
    lat: -0.3,
    lng: 36.08,
    zoom: 6,
  },
] as const;

const SURVEY_TABS = [
  {
    id: "number",
    label: "Number Range",
    varName: "water_depth_cm",
    prompt: "How deep is water below the soil surface?",
    helper: "Valid range: 0 to 180 cm (outliers flagged automatically)",
    bars: [
      { label: "0-30", pct: 34 },
      { label: "31-60", pct: 86 },
      { label: "61-90", pct: 62 },
      { label: "91-120", pct: 40 },
      { label: "121+", pct: 18 },
    ],
  },
  {
    id: "voice",
    label: "Voice & Photo",
    varName: "farmer_voice_note",
    prompt: "Record the farmer describing last season's rainfall.",
    helper: "Native dialect audio clipped up to 45s with site photo",
    bars: [
      { label: "VN", pct: 92 },
      { label: "ID", pct: 78 },
      { label: "PH", pct: 70 },
      { label: "TH", pct: 64 },
      { label: "KE", pct: 55 },
    ],
  },
  {
    id: "check",
    label: "Check Trap",
    varName: "control_check_01",
    prompt: "Hidden honesty check to spot rushed or copied entries.",
    helper: "Failing holds payout automatically before money leaves escrow",
    bars: [
      { label: "Pass", pct: 90 },
      { label: "Review", pct: 7 },
      { label: "Held", pct: 3 },
    ],
  },
] as const;

const GEOFENCE_VILLAGES = [
  {
    id: "mekong",
    label: "Mekong Delta, VN",
    lat: 10.0452,
    lng: 105.7469,
    radius: 650,
    thumb: "/images/photos/vietnam-mangrove-forest.jpg",
    language: "Vietnamese",
    script:
      "Your voice and location stay anonymous for research. You may stop anytime or delete your answer within 90 days.",
  },
  {
    id: "kalimantan",
    label: "Kalimantan, ID",
    lat: -0.0263,
    lng: 109.3425,
    radius: 850,
    thumb: "/images/photos/indonesia-water-channel.jpg",
    language: "Bahasa Indonesia",
    script:
      "Suara dan lokasi Anda tetap anonim untuk penelitian. Anda boleh berhenti kapan saja atau menghapus jawaban dalam 90 hari.",
  },
  {
    id: "chiangmai",
    label: "Chiang Mai, TH",
    lat: 18.7883,
    lng: 98.9853,
    radius: 750,
    thumb: "/images/photos/thailand-chiang-mai-valley.jpg",
    language: "Thai",
    script:
      "เสียงและตำแหน่งของคุณจะถูกเก็บเป็นความลับเพื่อการวิจัย คุณสามารถหยุดได้ทุกเมื่อภายใน 90 วัน",
  },
] as const;

const DISPATCH_HUBS = [
  { id: "sg", label: "Singapore Hub", lat: 1.3521, lng: 103.8198 },
  { id: "gva", label: "Geneva Lab", lat: 46.2044, lng: 6.1432 },
  { id: "nyc", label: "New York Team", lat: 40.7128, lng: -74.006 },
];

const DISPATCH_TARGETS: ReadonlyArray<MapRegionPin> = [
  { id: "mekong", label: "Mekong", lat: 10.0452, lng: 105.7469, currency: "VND", scouts: 94, isLive: true },
  { id: "namtramy", label: "Nam Trà My", lat: 15.0522, lng: 108.0815, currency: "VND", scouts: 42, isLive: true },
  { id: "kalimantan", label: "Kalimantan", lat: -0.0263, lng: 109.3425, currency: "IDR", scouts: 64, isLive: true },
  { id: "mindanao", label: "Mindanao", lat: 7.8731, lng: 125.0928, currency: "PHP", scouts: 48, isLive: true },
  { id: "chiangmai", label: "Chiang Mai", lat: 18.7883, lng: 98.9853, currency: "THB", scouts: 39, isLive: true },
  { id: "rift", label: "Rift Valley", lat: -0.3031, lng: 36.08, currency: "KES", scouts: 112, isLive: true },
  { id: "cusco", label: "Cusco", lat: -13.5319, lng: -71.9675, currency: "PEN", scouts: 68, isLive: true },
];

const DISPATCH_ARCS: ReadonlyArray<MapDispatchArc> = [
  { id: "a1", fromLat: 1.3521, fromLng: 103.8198, toLat: 10.0452, toLng: 105.7469, color: "#D4F257" },
  { id: "a2", fromLat: 1.3521, fromLng: 103.8198, toLat: 15.0522, toLng: 108.0815, color: "#7CECC5" },
  { id: "a3", fromLat: 1.3521, fromLng: 103.8198, toLat: -0.0263, toLng: 109.3425, color: "#D4F257" },
  { id: "a4", fromLat: 1.3521, fromLng: 103.8198, toLat: 7.8731, toLng: 125.0928, color: "#7CECC5" },
  { id: "a5", fromLat: 1.3521, fromLng: 103.8198, toLat: 18.7883, toLng: 98.9853, color: "#D4F257" },
  { id: "a6", fromLat: 46.2044, fromLng: 6.1432, toLat: -0.3031, toLng: 36.08, color: "#6EE7EE" },
  { id: "a7", fromLat: 40.7128, fromLng: -74.006, toLat: -13.5319, toLng: -71.9675, color: "#6EE7EE" },
];

const NEARBY_STACK_PHOTOS: ReadonlyArray<StackedPhotoItem> = [
  {
    id: "scout-art",
    src: "/images/art-scout-community.jpg",
    alt: "Hand painted illustration of a young scout interviewing an elder farmer in highland coffee and cacao terraces",
    location: "Quảng Nam Highlands",
    country: "Vietnam",
    caption: "Trusted neighbor interview in native dialect",
    tag: "Editorial Art",
    payout: "355,880 VND",
  },
  {
    id: "vn-portrait",
    src: "/images/photos/vietnam-farmer-portrait.jpg",
    alt: "Local rice farmer in central Vietnam",
    location: "Hội An Basin",
    country: "Vietnam",
    caption: "Household water & crop adaptation check",
    tag: "Verified Photo",
    payout: "355,880 VND",
  },
  {
    id: "vn-coffee",
    src: "/images/photos/vietnam-khe-sanh-coffee.jpg",
    alt: "Khe Sanh highland coffee farming in Vietnam",
    location: "Khe Sanh Hills",
    country: "Vietnam",
    caption: "Smallholder coffee shade & harvest survey",
    tag: "Open Study",
    payout: "355,880 VND",
  },
  {
    id: "mk-boats",
    src: "/images/photos/mekong-cai-be-boats.jpg",
    alt: "Boats on the Mekong River in Cai Be, Vietnam",
    location: "Cái Bè River",
    country: "Vietnam",
    caption: "Mekong salinity & river market pricing",
    tag: "Open Study",
    payout: "355,880 VND",
  },
  {
    id: "vn-central",
    src: "/images/photos/vietnam-central-agriculture.jpg",
    alt: "Central Vietnam agricultural valley plots",
    location: "Central Valley",
    country: "Vietnam",
    caption: "Plot boundary & fertilizer input log",
    tag: "Open Study",
    payout: "355,880 VND",
  },
  {
    id: "ph-terraces",
    src: "/images/photos/philippines-upland-terraces.jpg",
    alt: "Upland agricultural terraces near Mount Pulag in the Philippines",
    location: "Mindanao & Uplands",
    country: "Philippines",
    caption: "Slope cacao & recovery survey",
    tag: "Open Study",
    payout: "867 PHP",
  },
];

const OFFLINE_STACK_PHOTOS: ReadonlyArray<StackedPhotoItem> = [
  {
    id: "water-sample",
    src: "/images/photos/water-field-sampling.jpg",
    alt: "Field sampling of rural water supply",
    location: "Estuary Station",
    country: "Vietnam",
    caption: "Salinity & pH test sealed offline",
    tag: "Offline Saved",
  },
  {
    id: "vn-planting",
    src: "/images/photos/vietnam-rice-planting.jpg",
    alt: "Farmers planting rice seedlings in Vietnam",
    location: "Red River & Mekong",
    country: "Vietnam",
    caption: "Crop calendar clip & GPS ±3.1m",
    tag: "Offline Saved",
  },
  {
    id: "id-crop",
    src: "/images/photos/indonesia-farmer-crop.jpg",
    alt: "Indonesian farmer inspecting crops in field",
    location: "Kapuas Basin",
    country: "Indonesia",
    caption: "Pest inspection photo & voice note",
    tag: "Queued to Sync",
  },
  {
    id: "vn-mangrove",
    src: "/images/photos/vietnam-mangrove-forest.jpg",
    alt: "Mangrove forest conservation zone in Vietnam",
    location: "Coastal Mangroves",
    country: "Vietnam",
    caption: "Carbon plot record saved locally",
    tag: "Synced Ready",
  },
  {
    id: "id-water",
    src: "/images/photos/indonesia-water-channel.jpg",
    alt: "Traditional irrigation channel in Indonesia",
    location: "West Kalimantan",
    country: "Indonesia",
    caption: "Canal depth measurement & consent",
    tag: "Queued to Sync",
  },
  {
    id: "ke-farm",
    src: "/images/photos/kenya-smallholder-farm.jpg",
    alt: "Smallholder farm in Kenya",
    location: "Rift Valley",
    country: "Kenya",
    caption: "Crop pest report queued without 4G",
    tag: "Offline Saved",
  },
];

const SCREEN_FUNNEL = [
  { label: "Packets received", count: "240", pct: 100, color: "#6EE7EE" },
  { label: "Inside GPS map zone", count: "228", pct: 95, color: "#34D399" },
  { label: "Unique photo & audio", count: "221", pct: 92, color: "#D4F257" },
  { label: "Passed check question", count: "216", pct: 90, color: "#10B981" },
] as const;

const FLAGGED_REASONS = [
  { id: "MK-109", issue: "GPS 2.4 km outside target village", action: "Paused for retake" },
  { id: "ID-044", issue: "Duplicate photo detected", action: "Payment held" },
  { id: "PH-212", issue: "Failed hidden check question", action: "Sent to review" },
] as const;

const REVIEW_PACKETS = [
  {
    id: "vn",
    label: "Mekong · Vietnamese",
    photo: "/images/photos/water-quality-testing.jpg",
    scout: "Nguyễn Thảo",
    quote: "Dry season river salinity arrived three weeks earlier than last year near the west gate.",
    total: 96,
    bars: [
      { label: "Complete", score: "5/5", pct: 100, color: "#0E7490" },
      { label: "Language", score: "5/5", pct: 100, color: "#0D7A5F" },
      { label: "GPS & Photo", score: "5/5", pct: 100, color: "#15803D" },
      { label: "Consent", score: "5/5", pct: 100, color: "#0C1720" },
      { label: "Honesty", score: "4/5", pct: 80, color: "#B45309" },
    ],
  },
  {
    id: "id",
    label: "Kalimantan · Bahasa",
    photo: "/images/photos/indonesia-farmer-crop.jpg",
    scout: "Budi Santoso",
    quote: "Water level held 38 cm below the canal marker after morning rain across plot four.",
    total: 98,
    bars: [
      { label: "Complete", score: "5/5", pct: 100, color: "#0E7490" },
      { label: "Language", score: "5/5", pct: 100, color: "#0D7A5F" },
      { label: "GPS & Photo", score: "5/5", pct: 100, color: "#15803D" },
      { label: "Consent", score: "5/5", pct: 100, color: "#0C1720" },
      { label: "Honesty", score: "5/5", pct: 100, color: "#10B981" },
    ],
  },
  {
    id: "ph",
    label: "Mindanao · Cebuano",
    photo: "/images/photos/mekong-cai-be-boats.jpg",
    scout: "Maricel Cruz",
    quote: "Shade trees protected sixty percent of young cacao pods during the ridge windstorm.",
    total: 92,
    bars: [
      { label: "Complete", score: "5/5", pct: 100, color: "#0E7490" },
      { label: "Language", score: "4/5", pct: 80, color: "#0D7A5F" },
      { label: "GPS & Photo", score: "5/5", pct: 100, color: "#15803D" },
      { label: "Consent", score: "5/5", pct: 100, color: "#0C1720" },
      { label: "Honesty", score: "4/5", pct: 80, color: "#B45309" },
    ],
  },
] as const;

const PAYOUT_CURRENCIES = [
  { code: "VND", amount: "355,880 VND", region: "Vietnam" },
  { code: "IDR", amount: "221,900 IDR", region: "Indonesia" },
  { code: "PHP", amount: "809 PHP", region: "Philippines" },
  { code: "THB", amount: "484 THB", region: "Thailand" },
  { code: "KES", amount: "1,813 KES", region: "Kenya" },
  { code: "PEN", amount: "52 PEN", region: "Peru" },
] as const;

const SAMPLE_EXPORT_ROWS = [
  { id: "MK-201", region: "Mekong, VN", depth: "42 cm", gps: "±3.1m", score: "96%", paid: "355,880 VND" },
  { id: "KL-088", region: "Kalimantan, ID", depth: "38 cm", gps: "±3.4m", score: "98%", paid: "221,900 IDR" },
  { id: "MN-114", region: "Mindanao, PH", depth: "55 cm", gps: "±2.9m", score: "92%", paid: "809 PHP" },
] as const;

function FloatingPageRail({ activeId }: { activeId: string }) {
  return (
    <nav
      aria-label="Story page navigation"
      className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {PAGE_NAV.map((item) => {
        const active = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="group flex items-center gap-2.5"
          >
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                active
                  ? "bg-[#0C261C] text-[#D4F257] opacity-100 shadow-md"
                  : "bg-white/95 text-[#0C261C] opacity-0 shadow-xs group-hover:opacity-100"
              }`}
            >
              {item.num}. {item.label}
            </span>
            <span
              className={`block rounded-full border transition-all ${
                active
                  ? "h-3.5 w-3.5 border-[#0C261C] bg-[#D4F257] shadow-sm"
                  : "h-2.5 w-2.5 border-[#0C261C]/35 bg-white/80 group-hover:bg-[#0D7A5F]"
              }`}
            />
          </a>
        );
      })}
    </nav>
  );
}

export function StorytellingFeatureQuest() {
  const { openAuthModal, currentUser } = useClarifield();
  const [activeId, setActiveId] = useState<string>("step-01");
  const [selectedQuotaId, setSelectedQuotaId] = useState<string>("vn");
  const [activeSurveyTab, setActiveSurveyTab] = useState<string>("number");
  const [selectedVillageId, setSelectedVillageId] = useState<string>("mekong");
  const [budgetSamples, setBudgetSamples] = useState<number>(250);
  const [offlineSynced, setOfflineSynced] = useState<boolean>(false);
  const [selectedReviewId, setSelectedReviewId] = useState<string>("vn");
  const [selectedCurrency, setSelectedCurrency] = useState<string>("VND");

  useEffect(() => {
    const sections = PAGE_NAV.map((p) => document.getElementById(p.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { threshold: [0.3, 0.55] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const selectedQuota =
    QUOTA_ROWS.find((q) => q.id === selectedQuotaId) ?? QUOTA_ROWS[0];
  const activeSurvey =
    SURVEY_TABS.find((t) => t.id === activeSurveyTab) ?? SURVEY_TABS[0];
  const selectedVillage =
    GEOFENCE_VILLAGES.find((v) => v.id === selectedVillageId) ?? GEOFENCE_VILLAGES[0];
  const activeReview =
    REVIEW_PACKETS.find((r) => r.id === selectedReviewId) ?? REVIEW_PACKETS[0];
  const activeCurrency =
    PAYOUT_CURRENCIES.find((c) => c.code === selectedCurrency) ?? PAYOUT_CURRENCIES[0];

  const step1Pins: MapRegionPin[] = QUOTA_ROWS.map((r) => ({
    id: r.id,
    label: r.name,
    subLabel: `${r.done}/${r.goal} target interviews (${r.pct}%)`,
    lat: r.lat,
    lng: r.lng,
    currency: r.fx,
    isActive: r.id === selectedQuotaId,
    isLive: true,
  }));

  const villageGeofences: MapGeofenceCircle[] = [
    {
      id: `vf-${selectedVillage.id}`,
      lat: selectedVillage.lat,
      lng: selectedVillage.lng,
      radiusMeters: selectedVillage.radius,
      color: "#B84623",
      fillColor: "#E85334",
      fillOpacity: 0.16,
      label: `Verified GPS zone (${selectedVillage.radius}m radius)`,
    },
  ];

  const totalBudgetUsd = budgetSamples * 18;
  const scoutShareUsd = Math.round(totalBudgetUsd * 0.78);
  const reviewerShareUsd = Math.round(totalBudgetUsd * 0.16);
  const feeShareUsd = totalBudgetUsd - scoutShareUsd - reviewerShareUsd;

  return (
    <div id="journey" className="relative">
      <FloatingPageRail activeId={activeId} />

      {/* =================================================================
          STEP 1 · PICK LOCATIONS & FAIR SAMPLE GOALS (Real Interactive Map)
          ================================================================= */}
      <section
        id="step-01"
        className="riso-grain flex min-h-[100svh] items-center bg-[#FAF6ED] py-24 text-[#0C261C]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#0D7A5F]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0C261C] text-xs font-extrabold text-[#D4F257]">
                1
              </span>
              <span>Pick Locations</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Pick locations{" "}
              <span className="font-editorial block font-normal italic marker-citron text-[#0C261C]">
                &amp; fair sample goals.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-[#0C261C]/78">
              Click any country below to zoom the real map and inspect how village quotas balance across Southeast Asia and global corridors.
            </p>

            {/* Interactive Quota Dashboard (Explicit CSS Widths, Always Filled) */}
            <div className="space-y-2.5 rounded-3xl bg-white p-5 shadow-md">
              {QUOTA_ROWS.map((row) => {
                const active = row.id === selectedQuotaId;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => setSelectedQuotaId(row.id)}
                    className={`block w-full rounded-2xl p-2.5 text-left transition-colors cursor-pointer ${
                      active ? "bg-[#E5F1EA]" : "hover:bg-[#FAF6ED]"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between text-sm font-bold">
                      <span>
                        {row.name}{" "}
                        <span className="font-normal text-[#0C261C]/62">
                          ({row.sub})
                        </span>
                      </span>
                      <span className="font-mono text-xs text-[#0D7A5F]">
                        {row.done}/{row.goal} · {row.pct}%
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#0C261C]/10">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${row.pct}%`,
                          backgroundColor: row.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="overflow-hidden rounded-[28px] border border-[#0C261C]/12 bg-white p-2.5 shadow-xl sm:p-3">
              <RealCorridorMap
                center={[selectedQuota.lat, selectedQuota.lng]}
                zoom={selectedQuota.zoom}
                theme="light"
                heightClassName="h-[290px] sm:h-[450px]"
                regions={step1Pins}
                onSelectRegion={(id) => setSelectedQuotaId(id)}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 pb-1 text-xs sm:text-sm">
                <span className="font-bold text-[#0C261C]">
                  Focused: {selectedQuota.name} ({selectedQuota.sub})
                </span>
                <span className="font-semibold text-[#0D7A5F]">
                  Local currency: {selectedQuota.fx}
                </span>
              </div>
            </div>
            <div className="hidden items-center justify-end gap-4 pr-2 sm:flex">
              <p className="max-w-xs text-right text-xs font-medium text-[#0C261C]/68">
                Balanced quotas keep remote mountain and river communities represented accurately.
              </p>
              <TopographicCompassIllustration className="h-20 w-32 shrink-0" />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 2 · BUILD YOUR SURVEY (Interactive Designer & Live Chart)
          ================================================================= */}
      <section
        id="step-02"
        className="flex min-h-[100svh] items-center bg-[#E5F1EA] py-24 text-[#0C261C]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Interactive Survey & Response Dashboard */}
          <div className="order-2 rounded-3xl bg-white p-6 shadow-xl sm:p-7 lg:order-1 lg:col-span-7">
            <div className="flex flex-wrap gap-2 border-b border-[#0C261C]/10 pb-4">
              {SURVEY_TABS.map((tab) => {
                const active = tab.id === activeSurveyTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveSurveyTab(tab.id)}
                    className={`min-h-[40px] rounded-full px-4 text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0C261C] text-[#D4F257]"
                        : "bg-[#E5F1EA] text-[#0C261C] hover:bg-[#D2E7DA]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F1EA] px-3 py-1 text-xs font-bold text-[#0D7A5F]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeSurvey.label}
                </span>
                <span className="rounded-lg bg-[#FAF6ED] px-3 py-1 font-mono text-xs font-bold text-[#0C261C]/80">
                  {activeSurvey.varName}
                </span>
              </div>

              <p className="font-display text-2xl font-extrabold text-[#0C261C]">
                {activeSurvey.prompt}
              </p>
              <p className="text-sm text-[#0C261C]/70">{activeSurvey.helper}</p>

              {/* Live Explicit-Height Distribution Histogram */}
              <div className="rounded-2xl bg-[#FAF6ED] p-5">
                <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#0C261C]/72">
                  <span>Live answer preview</span>
                  <span className="text-[#0D7A5F]">Ready for Excel, Stata &amp; R</span>
                </div>
                <div className="flex h-36 items-end justify-between gap-3 border-b border-[#0C261C]/12 pb-2">
                  {activeSurvey.bars.map((bar) => (
                    <div
                      key={bar.label}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      <span className="font-mono text-xs font-bold text-[#0C261C]">
                        {bar.pct}%
                      </span>
                      <div
                        className="w-full max-w-[60px] rounded-t-xl bg-gradient-to-t from-[#0D7A5F] to-[#34D399] transition-all duration-500"
                        style={{ height: `${Math.max(12, bar.pct * 0.8)}%` }}
                      />
                      <span className="text-xs font-semibold text-[#0C261C]/72">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 space-y-6 lg:order-2 lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#0D7A5F]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0C261C] text-xs font-extrabold text-[#D4F257]">
                2
              </span>
              <span>Survey Builder</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Ask clearly.{" "}
              <span className="font-editorial block font-normal italic marker-sun text-[#0C261C]">
                Verify every reply.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-[#0C261C]/78">
              Mix multiple choice, 1 to 5 ratings, numbers, voice notes, and photos in minutes. Or type one sentence and let{" "}
              <strong>AI Survey Maker</strong> draft it for you.
            </p>
            <div className="flex items-center gap-4 pt-1">
              <FieldClipboardSealIllustration className="h-24 w-32 shrink-0" />
              <div className="relative hidden h-24 w-36 overflow-hidden rounded-2xl border-4 border-white shadow-md sm:block">
                <Image
                  src="/images/photos/water-quality-testing.jpg"
                  alt="Water supply field verification"
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <span className="rounded-full bg-white px-4 py-1.5 shadow-xs">
                Multiple Choice
              </span>
              <span className="rounded-full bg-white px-4 py-1.5 shadow-xs">
                1 to 5 Rating
              </span>
              <span className="rounded-full bg-white px-4 py-1.5 shadow-xs">
                Number Range
              </span>
              <span className="rounded-full bg-white px-4 py-1.5 shadow-xs">
                Voice &amp; Photo Proof
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 3 · GPS ZONE & CLEAR CONSENT (Real Zoomed Village Map)
          ================================================================= */}
      <section
        id="step-03"
        className="flex min-h-[100svh] items-center bg-[#F6EAD9] py-24 text-[#261610]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#B84623]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B84623] text-xs font-extrabold text-white">
                3
              </span>
              <span>GPS &amp; Consent</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Right place.{" "}
              <span className="font-editorial block font-normal italic marker-coral text-[#261610]">
                Clear consent first.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-[#261610]/80">
              Draw a real metric GPS zone around your target villages and require{" "}
              <strong>local language consent</strong> before question one ever opens.
            </p>

            {/* Village Consent Switcher */}
            <div className="flex flex-wrap gap-2">
              {GEOFENCE_VILLAGES.map((v) => {
                const active = v.id === selectedVillageId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVillageId(v.id)}
                    className={`min-h-[38px] rounded-full px-3.5 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#B84623] text-white"
                        : "bg-white text-[#261610] hover:bg-[#FFFDF8]"
                    }`}
                  >
                    {v.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3.5 rounded-3xl bg-[#FFFDF8] p-4 shadow-lg sm:p-5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
                <Image
                  src={selectedVillage.thumb}
                  alt={selectedVillage.label}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#0D7A5F]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Consent Script · {selectedVillage.language}
                  </span>
                </div>
                <p className="font-editorial mt-1.5 text-sm italic leading-relaxed text-[#0C261C] sm:text-base">
                  &ldquo;{selectedVillage.script}&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[28px] border border-[#261610]/12 bg-white p-2.5 shadow-xl sm:p-3">
              <RealCorridorMap
                center={[selectedVillage.lat, selectedVillage.lng]}
                zoom={13}
                theme="light"
                heightClassName="h-[290px] sm:h-[440px]"
                geofenceCircles={villageGeofences}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 pb-1 text-sm">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#B84623]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {selectedVillage.label} ({selectedVillage.radius}m fence)
                </span>
                <span className="font-mono text-xs text-[#261610]/65">
                  {selectedVillage.lat.toFixed(4)}°, {selectedVillage.lng.toFixed(4)}°
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 4 · BUDGET & LIVE DISPATCH (Real Dark Map + Geodesic Arcs)
          ================================================================= */}
      <section
        id="step-04"
        className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#082017] py-24 text-[#F5F8F4]"
      >
        <div className="relative z-10 mx-auto w-full max-w-[1320px] space-y-8 px-5 sm:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#D4F257]">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D4F257] text-xs font-extrabold text-[#0C261C]">
                  4
                </span>
                <Radio className="h-4 w-4 animate-pulse" aria-hidden="true" />
                <span>Budget &amp; Go Live</span>
              </div>
              <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
                Lock the budget.{" "}
                <span className="font-editorial font-normal italic text-[#7CECC5]">
                  Reach scouts in seconds.
                </span>
              </h2>
              <p className="max-w-xl text-[17px] leading-relaxed text-white/82">
                No hidden middlemen. Every study shows the exact split before publishing live to local scouts across Southeast Asia and global hubs.
              </p>
            </div>

            {/* Interactive Budget Split Calculator Dashboard */}
            <div className="space-y-4 rounded-3xl border border-white/15 bg-white/8 p-6 backdrop-blur-sm lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/90">
                  <Lock className="h-4 w-4 text-[#7CECC5]" aria-hidden="true" />
                  Budget Split Calculator
                </span>
                <div className="flex gap-1.5">
                  {[100, 250, 500].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setBudgetSamples(n)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                        budgetSamples === n
                          ? "bg-[#D4F257] text-[#0C261C]"
                          : "bg-white/12 text-white hover:bg-white/22"
                      }`}
                    >
                      {n} interviews
                    </button>
                  ))}
                </div>
              </div>

              <p className="font-display text-3xl font-extrabold text-[#D4F257]">
                ${totalBudgetUsd.toLocaleString("en-US")} locked
              </p>

              <div className="flex h-4 w-full overflow-hidden rounded-full">
                <div className="h-full bg-[#D4F257]" style={{ width: "78%" }} />
                <div className="h-full bg-[#7CECC5]" style={{ width: "16%" }} />
                <div className="h-full bg-[#6EE7EE]" style={{ width: "6%" }} />
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="font-bold text-[#D4F257]">
                    ${scoutShareUsd.toLocaleString("en-US")}
                  </div>
                  <div className="text-white/70">Scout 78%</div>
                </div>
                <div>
                  <div className="font-bold text-[#7CECC5]">
                    ${reviewerShareUsd.toLocaleString("en-US")}
                  </div>
                  <div className="text-white/70">Reviewer 16%</div>
                </div>
                <div>
                  <div className="font-bold text-[#6EE7EE]">
                    ${feeShareUsd.toLocaleString("en-US")}
                  </div>
                  <div className="text-white/70">Platform 6%</div>
                </div>
              </div>
            </div>
          </div>

          {/* REAL World / SEA Cartographic Dispatch Map with Geodesic Arcs */}
          <div className="overflow-hidden rounded-[28px] border border-white/15 bg-[#091520] p-3 shadow-2xl">
            <RealCorridorMap
              center={[12, 62]}
              zoom={3}
              theme="dark"
              heightClassName="h-[300px] sm:h-[430px]"
              hubMarkers={DISPATCH_HUBS}
              regions={DISPATCH_TARGETS}
              dispatchArcs={DISPATCH_ARCS}
            />
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 5 · NEARBY STUDIES (Stacked Photo Deck + Live Scout Board)
          ================================================================= */}
      <section
        id="step-05"
        className="flex min-h-[100svh] items-center bg-[#FFF9F2] py-24 text-[#0C261C]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <StackedPhotoDeck items={NEARBY_STACK_PHOTOS} tone="light" />
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#166534]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0C261C] text-xs font-extrabold text-[#D4F257]">
                5
              </span>
              <span>Nearby Studies</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Trusted neighbors{" "}
              <span className="font-editorial block font-normal italic marker-mint text-[#0C261C]">
                join nearby studies.
              </span>
            </h2>
            <p className="text-[17px] leading-relaxed text-[#0C261C]/78">
              Flip through real field cards from our active Southeast Asia network. Scouts pick studies matching their dialect and see take home pay upfront.
            </p>

            {/* Enriched Live Scout Study Board Dashboard */}
            <div className="space-y-4 rounded-3xl border border-[#0C261C]/12 bg-white p-5 shadow-md">
              <div className="flex items-center justify-between text-sm font-bold">
                <span className="text-emerald-700">● Open Nearby Now</span>
                <span className="text-xs text-[#0C261C]/60">3 quick quiz checks</span>
              </div>
              <div className="space-y-3.5">
                {[
                  { title: "Mekong Salinity Check", pay: "355,880 VND", pct: 82 },
                  { title: "Kalimantan Peat Station", pay: "253,600 IDR", pct: 64 },
                  { title: "Mindanao Cacao Survey", pay: "867 PHP", pct: 48 },
                ].map((study) => (
                  <div key={study.title} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span>{study.title}</span>
                      <span className="font-mono text-xs text-[#0D7A5F]">
                        {study.pay}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0C261C]/10">
                      <div
                        className="h-full rounded-full bg-[#0D7A5F]"
                        style={{ width: `${study.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 6 · OFFLINE RECORDING (Field Photo Stack + Offline Queue)
          ================================================================= */}
      <section
        id="step-06"
        className="flex min-h-[100svh] items-center bg-[#0F261C] py-24 text-[#F5F8F4]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-amber-300">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D4F257] text-xs font-extrabold text-[#0C261C]">
                6
              </span>
              <WifiOff className="h-4 w-4" aria-hidden="true" />
              <span>Record Offline</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Zero signal.{" "}
              <span className="font-editorial block font-normal italic text-[#D4F257]">
                Zero lost stories.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-white/82">
              Record 45 second voice clips, snap site photos, and lock GPS completely offline. Everything saves safely and syncs once back in town.
            </p>
            <OfflineMountainRecorderIllustration className="hidden h-28 w-44 sm:block" />

            {/* Interactive Offline Queue Dashboard */}
            <div className="space-y-4 rounded-3xl border border-white/15 bg-white/8 p-5 backdrop-blur-sm">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>Offline Queue Status</span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs ${
                    offlineSynced
                      ? "bg-emerald-400/20 text-emerald-300"
                      : "bg-amber-300/20 text-amber-200"
                  }`}
                >
                  {offlineSynced ? "All 3 synced" : "3 saved locally"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center text-xs">
                <div className="rounded-2xl bg-white/8 p-3">
                  <Mic className="mx-auto mb-1 h-5 w-5 text-[#D4F257]" aria-hidden="true" />
                  <div className="font-bold">45s Voice</div>
                </div>
                <div className="rounded-2xl bg-white/8 p-3">
                  <Camera className="mx-auto mb-1 h-5 w-5 text-[#7CECC5]" aria-hidden="true" />
                  <div className="font-bold">Site Photo</div>
                </div>
                <div className="rounded-2xl bg-white/8 p-3">
                  <MapPin className="mx-auto mb-1 h-5 w-5 text-[#6EE7EE]" aria-hidden="true" />
                  <div className="font-bold">Saved GPS</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOfflineSynced((v) => !v)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#D4F257] text-sm font-bold text-[#0C261C] cursor-pointer hover:bg-[#E1F782]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{offlineSynced ? "Simulate Offline Again" : "Sync 3 Queued Packets"}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <StackedPhotoDeck
              items={OFFLINE_STACK_PHOTOS}
              tone="dark"
              tapeColor="bg-[#7CECC5]/90"
            />
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 7 · SMART FRAUD FILTER (Complete Forensic Screening Dashboard)
          ================================================================= */}
      <section
        id="step-07"
        className="blueprint-grid flex min-h-[100svh] items-center bg-[#0B1822] py-24 text-[#EAF2F7]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#6EE7EE]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6EE7EE] text-xs font-extrabold text-[#0C1720]">
                7
              </span>
              <span>Fraud Filter</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Bad data gets{" "}
              <span className="font-editorial block font-normal italic text-[#D4F257]">
                stopped automatically.
              </span>
            </h2>
            <p className="max-w-md text-[17px] leading-relaxed text-white/80">
              Before a human reviewer even clicks play, Clarifield checks GPS distance, duplicate photos, and hidden check questions.
            </p>
            <ForensicLoupeStampIllustration className="hidden h-24 w-36 sm:block" />

            {/* 4 KPI Summary Tiles */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/12 bg-white/6 p-4">
                <div className="font-display text-3xl font-extrabold text-[#6EE7EE]">240</div>
                <div className="text-xs font-medium text-white/75">Packets received</div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/6 p-4">
                <div className="font-display text-3xl font-extrabold text-[#34D399]">216</div>
                <div className="text-xs font-medium text-white/75">Clean &amp; ready</div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/6 p-4">
                <div className="font-display text-3xl font-extrabold text-[#D4F257]">17</div>
                <div className="text-xs font-medium text-white/75">GPS / duplicate flags</div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/6 p-4">
                <div className="font-display text-3xl font-extrabold text-rose-300">7</div>
                <div className="text-xs font-medium text-white/75">Check traps caught</div>
              </div>
            </div>
          </div>

          {/* 4-Stage Visual Funnel + Flagged Log (100% Filled Bars!) */}
          <div className="relative space-y-6 overflow-hidden rounded-3xl border border-white/14 bg-[#0F2231]/95 p-6 shadow-2xl sm:p-8 lg:col-span-7">
            <div className="space-y-4">
              {SCREEN_FUNNEL.map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <span>{row.label}</span>
                    <span className="font-mono text-[#D4F257]">
                      {row.count} ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-4 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${row.pct}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-white/12 pt-5">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-rose-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                24 flagged entries paused before any money leaves your budget
              </p>
              <div className="divide-y divide-white/10 text-xs">
                {FLAGGED_REASONS.map((f) => (
                  <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <span className="font-mono font-bold text-[#D4F257]">{f.id}</span>
                    <span className="flex-1 text-white/82">{f.issue}</span>
                    <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 font-semibold text-rose-200">
                      {f.action}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 8 · HUMAN QUALITY REVIEW (Interactive Reviewer Desk)
          ================================================================= */}
      <section
        id="step-08"
        className="flex min-h-[100svh] items-center bg-[#EDF2F6] py-24 text-[#0C1720]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          {/* Interactive Switchable Photo & Transcript Packet */}
          <div className="space-y-4 lg:col-span-6">
            <div className="flex flex-wrap gap-2">
              {REVIEW_PACKETS.map((pkt) => {
                const active = pkt.id === selectedReviewId;
                return (
                  <button
                    key={pkt.id}
                    type="button"
                    onClick={() => setSelectedReviewId(pkt.id)}
                    className={`min-h-[38px] rounded-full px-4 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0C1720] text-[#D4F257]"
                        : "bg-white text-[#0C1720] hover:bg-slate-100"
                    }`}
                  >
                    {pkt.label}
                  </button>
                );
              })}
            </div>

            <div className="paper-sticker overflow-hidden !rounded-3xl !p-4">
              <div className="relative h-64 w-full overflow-hidden rounded-2xl">
                <Image
                  src={activeReview.photo}
                  alt={activeReview.label}
                  fill
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-full bg-[#0C1720]/85 px-3 py-1 text-xs font-bold text-[#7CECC5]">
                  Scout: {activeReview.scout}
                </span>
              </div>
              <p className="font-editorial mt-4 px-1 text-lg italic leading-relaxed text-[#0C1720]">
                &ldquo;{activeReview.quote}&rdquo;
              </p>
            </div>
          </div>

          {/* Right Quality Review Scorecard (100% Filled Bars!) */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#0E7490]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0C1720] text-xs font-extrabold text-[#D4F257]">
                8
              </span>
              <span>Quality Review</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Real reviewers check{" "}
              <span className="font-editorial block font-normal italic marker-mint text-[#0C1720]">
                voice, nuance &amp; truth.
              </span>
            </h2>
            <p className="max-w-lg text-[17px] leading-relaxed text-[#0C1720]/78">
              Native language reviewers listen blind, score 5 quality checks, and approve, ask to retake, or hold payment.
            </p>

            <div className="rounded-3xl bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-baseline justify-between">
                <span className="text-sm font-bold text-[#0E7490]">
                  5 Point Quality Score
                </span>
                <span className="font-display text-4xl font-extrabold text-[#0C1720]">
                  {activeReview.total}%
                </span>
              </div>

              <div className="space-y-3">
                {activeReview.bars.map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{bar.label}</span>
                      <span className="font-mono text-[#0C1720]/78">{bar.score}</span>
                    </div>
                    <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#0C1720]/8">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${bar.pct}%`,
                          backgroundColor: bar.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-[#0D7A5F] px-4 py-1.5 text-white">
                  Approve &amp; Pay
                </span>
                <span className="rounded-full bg-amber-100 px-4 py-1.5 text-amber-900">
                  Ask to Retake
                </span>
                <span className="rounded-full bg-rose-100 px-4 py-1.5 text-rose-800">
                  Reject &amp; Hold
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          STEP 9 · INSTANT PAYOUT & CLEAN DOWNLOADS (Perforated Receipt + Table)
          ================================================================= */}
      <section
        id="step-09"
        className="flex min-h-[100svh] items-center bg-[#F5E6D8] py-24 text-[#261610]"
      >
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          {/* Interactive Perforated Local Payout Receipt */}
          <motion.div
            initial={{ opacity: 0, rotate: -1.2, y: 18 }}
            whileInView={{ opacity: 1, rotate: -0.5, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EXPO_EASE }}
            className="lg:col-span-5"
          >
            <div className="receipt-ticket overflow-hidden rounded-t-3xl p-7">
              <div className="flex items-center justify-between text-xs font-bold text-[#B84623]">
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="h-4 w-4" aria-hidden="true" />
                  Local Payout Receipt
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Paid
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {PAYOUT_CURRENCIES.map((cur) => (
                  <button
                    key={cur.code}
                    type="button"
                    onClick={() => setSelectedCurrency(cur.code)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
                      cur.code === selectedCurrency
                        ? "bg-[#0C261C] text-[#D4F257]"
                        : "bg-[#F5E6D8] text-[#261610] hover:bg-[#EAD4C0]"
                    }`}
                  >
                    {cur.code}
                  </button>
                ))}
              </div>

              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display mt-3 text-4xl font-extrabold text-[#0C261C] sm:text-5xl">
                    {activeCurrency.amount}
                  </p>
                  <p className="mt-1 text-sm text-[#261610]/70">
                    Direct local transfer to {activeCurrency.region}
                  </p>
                </div>
                <PayoutVoucherIllustration className="mt-2 h-20 w-20 shrink-0" />
              </div>
              <dl className="mt-6 space-y-2 border-t border-dashed border-[#261610]/20 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#261610]/65">Quality score</dt>
                  <dd className="font-bold">96%</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#261610]/65">Settlement speed</dt>
                  <dd className="font-bold text-emerald-800">Instant</dd>
                </div>
              </dl>
            </div>
            <div className="receipt-perforation h-3 rotate-180 bg-transparent" />
          </motion.div>

          {/* Right Live Table Preview + Exports */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold text-[#B84623]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B84623] text-xs font-extrabold text-white">
                9
              </span>
              <span>Payout &amp; Exports</span>
            </div>
            <h2 className="font-display text-4xl font-extrabold leading-[1.03] sm:text-5xl">
              Scouts paid fairly.{" "}
              <span className="font-editorial block font-normal italic marker-citron text-[#0C261C]">
                Clean data in one click.
              </span>
            </h2>

            {/* Clean Dataset Table Preview */}
            <div className="overflow-x-auto rounded-2xl bg-white p-4 shadow-md">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#261610]/12 font-semibold text-[#261610]/60">
                    <th className="py-2 pr-3">ID</th>
                    <th className="py-2 pr-3">Region</th>
                    <th className="py-2 pr-3">Water Depth</th>
                    <th className="py-2 pr-3">GPS</th>
                    <th className="py-2 pr-3">Quality</th>
                    <th className="py-2">Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#261610]/8 font-medium">
                  {SAMPLE_EXPORT_ROWS.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 pr-3 font-mono font-bold text-[#0D7A5F]">
                        {row.id}
                      </td>
                      <td className="py-2.5 pr-3">{row.region}</td>
                      <td className="py-2.5 pr-3">{row.depth}</td>
                      <td className="py-2.5 pr-3 font-mono">{row.gps}</td>
                      <td className="py-2.5 pr-3 font-bold text-emerald-700">
                        {row.score}
                      </td>
                      <td className="py-2.5 font-mono">{row.paid}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2 rounded-2xl bg-white p-5 shadow-md">
                <FileSpreadsheet className="h-6 w-6 text-[#0D7A5F]" aria-hidden="true" />
                <div className="font-display text-lg font-extrabold">Excel &amp; CSV</div>
                <p className="text-xs text-[#261610]/68">
                  Clean columns ready for Stata, R, or Excel.
                </p>
              </div>
              <div className="space-y-2 rounded-2xl bg-[#0C261C] p-5 text-[#FAF7F0] shadow-md">
                <FileText className="h-6 w-6 text-[#D4F257]" aria-hidden="true" />
                <div className="font-display text-lg font-extrabold">Data Guide</div>
                <p className="text-xs text-white/78">
                  Full sampling plan &amp; column definitions.
                </p>
              </div>
              <div className="space-y-2 rounded-2xl bg-[#B84623] p-5 text-white shadow-md">
                <FileArchive className="h-6 w-6 text-[#FDE68A]" aria-hidden="true" />
                <div className="font-display text-lg font-extrabold">Proof ZIP</div>
                <p className="text-xs text-white/88">
                  All records, checksums &amp; summaries bundled.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => openAuthModal(currentUser?.role ?? "organization")}
                className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-[#0C261C] px-8 text-sm font-bold text-[#D4F257] transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <span>
                  {currentUser
                    ? "Enter Your Workspace"
                    : "Sign In to Launch Your Study"}
                </span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#261610]/72">
                <Download className="h-4 w-4 text-[#B84623]" aria-hidden="true" />
                Ready in under 48 hours
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
