"use client";

import React from "react";

interface IllustrationProps {
  className?: string;
}

/** Open thesis notebook with scattered notes, broken needle, and unanswered data tags */
export function ScatteredThesisIllustration({ className = "h-36 w-full max-w-[260px]" }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 280 180"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Background tilted sticky notes */}
      <rect x="18" y="24" width="66" height="54" rx="5" fill="#FDE68A" stroke="#0C261C" strokeWidth="2.5" transform="rotate(-11 51 51)" />
      <text x="51" y="54" textAnchor="middle" fill="#92400E" fontSize="22" fontWeight="800" transform="rotate(-11 51 51)">?</text>

      <rect x="196" y="16" width="64" height="50" rx="5" fill="#FECACA" stroke="#0C261C" strokeWidth="2.5" transform="rotate(9 228 41)" />
      <text x="228" y="46" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="800" transform="rotate(9 228 41)">NO DATA</text>

      {/* Open thesis book */}
      <path d="M56 58 Q98 44 140 62 L140 152 Q98 134 56 148 Z" fill="#FFFDF8" stroke="#0C261C" strokeWidth="3" strokeLinejoin="round" />
      <path d="M224 58 Q182 44 140 62 L140 152 Q182 134 224 148 Z" fill="#F7F1E3" stroke="#0C261C" strokeWidth="3" strokeLinejoin="round" />
      {/* Ledger lines */}
      <path d="M72 78 L126 78 M72 94 L120 94 M72 110 L116 110 M72 126 L110 126" stroke="#0C261C" strokeOpacity="0.28" strokeWidth="2.5" strokeLinecap="round" />
      {/* Scattered dotted paths */}
      <path d="M154 86 Q178 68 206 96" stroke="#E85334" strokeWidth="2.5" strokeDasharray="5 5" strokeLinecap="round" />
      <circle cx="156" cy="118" r="5" fill="#0D7A5F" />
      <circle cx="186" cy="108" r="5" fill="#E85334" />
      <circle cx="204" cy="126" r="5" fill="#B45309" />
      {/* Broken compass ring */}
      <circle cx="140" cy="108" r="19" fill="#0C261C" stroke="#FFFDF8" strokeWidth="2.5" />
      <path d="M140 94 L145 108 L140 122 L135 108 Z" fill="#D4F257" />
      <path d="M36 130 L56 122" stroke="#E85334" strokeWidth="2.5" strokeDasharray="4 4" />
      <path d="M226 114 L252 126" stroke="#E85334" strokeWidth="2.5" strokeDasharray="4 4" />
    </svg>
  );
}

/** Field clipboard, fountain pen, soundwave cassette ribbon, leaf sprig, and wax seal */
export function FieldClipboardSealIllustration({ className = "h-36 w-full max-w-[240px]" }: IllustrationProps) {
  return (
    <svg viewBox="0 0 260 190" fill="none" className={className} aria-hidden="true">
      {/* Botanical leaf sprig behind */}
      <path d="M204 148 Q228 96 244 46" stroke="#0D7A5F" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="222" cy="84" rx="14" ry="7" fill="#7CECC5" stroke="#0C261C" strokeWidth="2" transform="rotate(-38 222 84)" />
      <ellipse cx="234" cy="110" rx="13" ry="6.5" fill="#10B981" stroke="#0C261C" strokeWidth="2" transform="rotate(22 234 110)" />
      {/* Clipboard base */}
      <rect x="34" y="28" width="146" height="148" rx="14" fill="#FFFDF8" stroke="#0C261C" strokeWidth="3" transform="rotate(-3 107 102)" />
      <rect x="78" y="16" width="58" height="22" rx="6" fill="#0C261C" transform="rotate(-3 107 27)" />
      <circle cx="107" cy="27" r="4" fill="#D4F257" />
      {/* Soundwave strip */}
      <rect x="52" y="54" width="106" height="26" rx="8" fill="#E5F1EA" stroke="#0D7A5F" strokeWidth="2" transform="rotate(-3 105 67)" />
      <path d="M64 67 V63 M74 71 V59 M84 69 V61 M94 74 V56 M104 68 V62 M114 72 V58 M124 67 V63 M134 70 V60 M144 68 V62" stroke="#0D7A5F" strokeWidth="3" strokeLinecap="round" />
      {/* Checklist rows */}
      <rect x="56" y="96" width="14" height="14" rx="4" fill="#D4F257" stroke="#0C261C" strokeWidth="2" />
      <path d="M78 103 H146" stroke="#0C261C" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.65" />
      <rect x="56" y="122" width="14" height="14" rx="4" fill="#7CECC5" stroke="#0C261C" strokeWidth="2" />
      <path d="M78 129 H134" stroke="#0C261C" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.55" />
      {/* Verified wax seal */}
      <circle cx="172" cy="134" r="30" fill="#E85334" stroke="#FFFDF8" strokeWidth="3" />
      <circle cx="172" cy="134" r="23" fill="none" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="4 3" />
      <text x="172" y="131" textAnchor="middle" fill="#FFFDF8" fontSize="9.5" fontWeight="800">PROOF</text>
      <text x="172" y="143" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontWeight="800">SEALED</text>
      {/* Pen */}
      <path d="M18 156 L58 98 L68 104 L28 162 L14 168 Z" fill="#F4D37E" stroke="#0C261C" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

/** Hand-drawn topographic elevation rings, river branches, compass rose, and GPS pin */
export function TopographicCompassIllustration({ className = "h-32 w-full max-w-[230px]" }: IllustrationProps) {
  return (
    <svg viewBox="0 0 240 160" fill="none" className={className} aria-hidden="true">
      <rect x="8" y="8" width="224" height="144" rx="18" fill="#E5F1EA" stroke="#0C261C" strokeWidth="2.5" />
      {/* Contour rings */}
      <ellipse cx="116" cy="84" rx="88" ry="52" stroke="#0D7A5F" strokeOpacity="0.28" strokeWidth="1.8" strokeDasharray="6 4" />
      <ellipse cx="116" cy="84" rx="60" ry="35" stroke="#0D7A5F" strokeOpacity="0.45" strokeWidth="1.8" />
      <ellipse cx="116" cy="84" rx="34" ry="20" fill="#7CECC5" fillOpacity="0.28" stroke="#0D7A5F" strokeWidth="2" />
      {/* River branch */}
      <path d="M12 118 Q62 96 106 104 T224 44" stroke="#0E7490" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.65" />
      {/* Compass rose */}
      <g transform="translate(192,116)">
        <circle cx="0" cy="0" r="20" fill="#FFFDF8" stroke="#0C261C" strokeWidth="2" />
        <path d="M0 -15 L4 0 L0 15 L-4 0 Z" fill="#E85334" />
        <path d="M-15 0 L0 -4 L15 0 L0 4 Z" fill="#0C261C" />
        <circle cx="0" cy="0" r="2.5" fill="#D4F257" />
      </g>
      {/* GPS target pin */}
      <path d="M116 42 C102 42 94 52 94 64 C94 78 116 98 116 98 C116 98 138 78 138 64 C138 52 130 42 116 42 Z" fill="#E85334" stroke="#FFFDF8" strokeWidth="2.5" />
      <circle cx="116" cy="63" r="6" fill="#FFFDF8" />
    </svg>
  );
}

/** Mountain ridge silhouette, crossed-out signal icon, and glowing offline voice vault */
export function OfflineMountainRecorderIllustration({ className = "h-36 w-full max-w-[260px]" }: IllustrationProps) {
  return (
    <svg viewBox="0 0 280 170" fill="none" className={className} aria-hidden="true">
      {/* Mountain ridges */}
      <path d="M8 148 L74 68 L136 128 L194 52 L272 148 Z" fill="#143B2B" stroke="#7CECC5" strokeWidth="2" strokeLinejoin="round" />
      <path d="M40 148 L112 88 L178 148 Z" fill="#0D2C20" stroke="#D4F257" strokeOpacity="0.45" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Flying paper birds */}
      <path d="M52 40 Q60 30 68 38 Q76 28 84 36" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" />
      {/* Crossed-out signal badge */}
      <circle cx="226" cy="40" r="22" fill="#0C261C" stroke="#F4D37E" strokeWidth="2.5" />
      <path d="M214 50 V44 M222 50 V38 M230 50 V32 M238 50 V26" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      <path d="M212 26 L240 54" stroke="#E85334" strokeWidth="4" strokeLinecap="round" />
      {/* Handheld offline recorder vault */}
      <rect x="104" y="64" width="72" height="94" rx="14" fill="#FFFDF8" stroke="#0C261C" strokeWidth="3" />
      <rect x="116" y="78" width="48" height="36" rx="7" fill="#0C261C" />
      <path d="M124 96 V92 M132 102 V90 M140 105 V87 M148 100 V92 M156 98 V94" stroke="#D4F257" strokeWidth="3" strokeLinecap="round" />
      <circle cx="140" cy="134" r="12" fill="#10B981" stroke="#0C261C" strokeWidth="2.2" />
      <path d="M135 134 L139 138 L146 130" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Editorial magnifying glass examining waveform, photo checksum frame, and honesty shield */
export function ForensicLoupeStampIllustration({ className = "h-32 w-full max-w-[230px]" }: IllustrationProps) {
  return (
    <svg viewBox="0 0 240 160" fill="none" className={className} aria-hidden="true">
      {/* Photo proof sheet */}
      <rect x="18" y="24" width="128" height="110" rx="12" fill="#0F2231" stroke="#6EE7EE" strokeWidth="2.5" />
      <rect x="30" y="38" width="104" height="44" rx="6" fill="#1A3A4F" />
      <path d="M38 72 L62 50 L82 66 L104 46 L126 72 Z" fill="#34D399" fillOpacity="0.6" />
      <path d="M34 98 V106 M46 94 V110 M58 96 V108 M70 92 V112 M82 96 V108 M94 94 V110 M106 98 V106" stroke="#D4F257" strokeWidth="3" strokeLinecap="round" />
      {/* Shield check */}
      <path d="M188 26 L218 38 V68 C218 92 188 106 188 106 C188 106 158 92 158 68 V38 Z" fill="#0D7A5F" stroke="#FFFDF8" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M176 66 L185 75 L202 56" stroke="#D4F257" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {/* Magnifying loupe */}
      <circle cx="122" cy="82" r="34" fill="#6EE7EE" fillOpacity="0.18" stroke="#FFFDF8" strokeWidth="5" />
      <circle cx="122" cy="82" r="30" fill="none" stroke="#0C1720" strokeWidth="2" />
      <path d="M148 106 L176 138" stroke="#E85334" strokeWidth="9" strokeLinecap="round" />
      <circle cx="110" cy="70" r="6" fill="#FFFDF8" fillOpacity="0.55" />
    </svg>
  );
}

/** Illustrated local payout voucher with botanical seal and ledger lines */
export function PayoutVoucherIllustration({ className = "h-24 w-24 shrink-0" }: IllustrationProps) {
  return (
    <svg viewBox="0 0 110 110" fill="none" className={className} aria-hidden="true">
      <rect x="10" y="18" width="90" height="74" rx="12" fill="#E5F1EA" stroke="#0C261C" strokeWidth="2.5" transform="rotate(-4 55 55)" />
      <circle cx="55" cy="52" r="22" fill="#D4F257" stroke="#0C261C" strokeWidth="2.2" />
      <path d="M44 52 L52 60 L67 44" stroke="#0C261C" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 80 H84" stroke="#0D7A5F" strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
      <circle cx="88" cy="24" r="10" fill="#B84623" stroke="#FFFDF8" strokeWidth="2" />
      <path d="M84 24 H92 M88 20 V28" stroke="#FFFDF8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
