import React from "react";

interface ClarifieldLogoProps {
  variant?: "dark" | "light";
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * Custom geometric mark for Clarifield:
 * An open optical "C" frame cradling twin highland terrain contours
 * and a sunlit focal truth beacon.
 */
export function ClarifieldLogo({
  variant = "dark",
  showWordmark = true,
  size = "md",
  className = "",
}: ClarifieldLogoProps) {
  const iconSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize =
    size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-[17px]";

  const isLightText = variant === "light";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={isLightText ? "#FAF7F0" : "#0C261C"}
        />
        {/* Open precision C lens arc */}
        <path
          d="M27.8 12.2C25.7 10.1 22.8 8.8 19.6 8.8C13.3 8.8 8.2 13.9 8.2 20.2C8.2 26.5 13.3 31.6 19.6 31.6C23.1 31.6 26.2 30 28.3 27.5"
          stroke={isLightText ? "#0C261C" : "#FAF7F0"}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Highland ridge terrain arc */}
        <path
          d="M12.6 24.4C15.5 19.4 19.2 18.6 22.6 22.2C24.4 24.1 26.4 24.1 28.8 21.8"
          stroke="#10B981"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Sunlit truth focal node */}
        <circle
          cx="26.2"
          cy="14.2"
          r="3.1"
          fill={isLightText ? "#10B981" : "#D4F257"}
        />
      </svg>

      {showWordmark ? (
        <span
          className={`font-display font-extrabold tracking-[-0.03em] leading-none ${textSize} ${
            isLightText ? "text-[#FAF7F0]" : "text-[#0C261C]"
          }`}
        >
          Clarifield
        </span>
      ) : null}
    </span>
  );
}
