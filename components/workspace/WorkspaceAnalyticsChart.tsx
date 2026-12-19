"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FIELD_REGIONS } from "@/lib/clarifield-seed";
import type { Project } from "@/lib/clarifield-types";

export default function WorkspaceAnalyticsChart({
  projects,
}: {
  projects: Project[];
}) {
  const data = projects.slice(0, 6).map((p) => {
    const region = FIELD_REGIONS.find((r) => r.id === p.regionId);
    return {
      corridor: region?.countryCode ?? p.code,
      Verified: p.verifiedSamples,
      Pending: p.pendingSamples,
      Flagged: p.flaggedSamples,
    };
  });

  return (
    <div className="h-[250px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
          <XAxis
            dataKey="corridor"
            tick={{ fill: "#0C261C", fontSize: 11, fontFamily: "monospace" }}
            axisLine={{ stroke: "#CBD5E1" }}
          />
          <YAxis
            tick={{ fill: "#475569", fontSize: 11, fontFamily: "monospace" }}
            axisLine={{ stroke: "#CBD5E1" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#0C261C",
              borderRadius: "14px",
              border: "none",
              color: "#FAF7F0",
              fontSize: "12px",
              fontFamily: "monospace",
            }}
          />
          <Bar
            dataKey="Verified"
            fill="#10B981"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
          <Bar
            dataKey="Pending"
            fill="#D97706"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
          <Bar
            dataKey="Flagged"
            fill="#E11D48"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
