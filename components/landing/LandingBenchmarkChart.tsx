"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const CORRIDOR_BENCHMARKS = [
  { region: "Vietnam", Clarifield: 14, Agency: 24, VerifiedPct: 98 },
  { region: "Indonesia", Clarifield: 16, Agency: 29, VerifiedPct: 97 },
  { region: "Philippines", Clarifield: 15, Agency: 26, VerifiedPct: 96 },
  { region: "Thailand", Clarifield: 17, Agency: 28, VerifiedPct: 98 },
  { region: "Kenya", Clarifield: 13, Agency: 23, VerifiedPct: 99 },
];

export default function LandingBenchmarkChart() {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={CORRIDOR_BENCHMARKS}
          margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(12,38,28,0.12)" />
          <XAxis
            dataKey="region"
            tick={{ fill: "#0C261C", fontSize: 12, fontWeight: 600 }}
            axisLine={{ stroke: "rgba(12,38,28,0.2)" }}
          />
          <YAxis
            unit="$"
            tick={{ fill: "#475569", fontSize: 12 }}
            axisLine={{ stroke: "rgba(12,38,28,0.2)" }}
          />
          <Tooltip
            formatter={(value, name) => [`$${String(value ?? 0)} / interview`, String(name ?? "")]}
            contentStyle={{
              backgroundColor: "#0C261C",
              borderRadius: "14px",
              border: "none",
              color: "#FAF7F0",
              fontSize: "13px",
              padding: "10px 14px",
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", fontWeight: 600, paddingTop: "8px" }}
          />
          <Bar
            dataKey="Clarifield"
            name="Clarifield Local Network"
            fill="#0D7A5F"
            radius={[8, 8, 0, 0]}
            maxBarSize={34}
          />
          <Bar
            dataKey="Agency"
            name="Traditional Fly In Agency"
            fill="#C85532"
            fillOpacity={0.55}
            radius={[8, 8, 0, 0]}
            maxBarSize={34}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
