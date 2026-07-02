"use client";

import React from "react";
import { HStack, Text, VStack } from "@/components/ui";

export function GroupedBarChart({
  categories,
  series,
  height = 220,
  valueFormatter,
}: {
  categories: string[];
  series: { name: string; color: string; values: number[] }[];
  height?: number;
  valueFormatter?: (v: number) => string;
}) {
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  return (
    <div>
      <div className="cms-chart-bars" style={{ height }}>
        {categories.map((cat, i) => (
          <div className="cms-chart-group" key={cat}>
            {series.map((s) => (
              <div
                key={s.name}
                className="cms-chart-bar"
                title={`${s.name}: ${valueFormatter ? valueFormatter(s.values[i]) : s.values[i]}`}
                style={{ height: `${(s.values[i] / max) * 100}%`, background: s.color }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="cms-chart-xaxis">
        {categories.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <HStack gap={4} style={{ marginTop: "var(--bds-space-3)" }}>
        {series.map((s) => (
          <HStack gap={2} align="center" key={s.name}>
            <span className="cms-legend-dot" style={{ background: s.color }} />
            <Text size="xs" tone="muted">{s.name}</Text>
          </HStack>
        ))}
      </HStack>
    </div>
  );
}

export function LineChart({
  points,
  color = "var(--bds-primary)",
  height = 220,
}: {
  points: { label: string; value: number }[];
  color?: string;
  height?: number;
}) {
  const w = 640;
  const max = Math.max(1, ...points.map((p) => p.value));
  const min = Math.min(0, ...points.map((p) => p.value));
  const range = max - min || 1;
  const stepX = w / Math.max(1, points.length - 1);
  const coords = points.map((p, i) => [i * stepX, height - ((p.value - min) / range) * height]);
  const path = coords.map((c, i) => (i === 0 ? "M" : "L") + c[0].toFixed(1) + "," + c[1].toFixed(1)).join(" ");
  const area = path + ` L${w},${height} L0,${height} Z`;
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" className="cms-linechart">
        <path d={area} fill={color} opacity="0.12" />
        <path d={path} fill="none" stroke={color} strokeWidth="2.5" />
        {coords.map((c, i) => (
          <circle key={i} cx={c[0]} cy={c[1]} r="3.5" fill={color} />
        ))}
      </svg>
      <div className="cms-chart-xaxis">
        {points.map((p) => (
          <span key={p.label}>{p.label}</span>
        ))}
      </div>
    </div>
  );
}

export function HBarChart({
  items,
  height = 26,
  valueFormatter,
}: {
  items: { label: string; value: number; color?: string }[];
  height?: number;
  valueFormatter?: (v: number) => string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <VStack gap={3}>
      {items.map((item) => (
        <div key={item.label} className="cms-hbar-row">
          <Text size="sm" style={{ width: 140, flexShrink: 0 }}>{item.label}</Text>
          <div className="cms-hbar-track" style={{ height }}>
            <div
              className="cms-hbar-fill"
              style={{ width: `${(item.value / max) * 100}%`, background: item.color || "var(--bds-primary)" }}
            />
          </div>
          <Text size="sm" weight="medium" style={{ width: 90, textAlign: "right", flexShrink: 0 }}>
            {valueFormatter ? valueFormatter(item.value) : item.value}
          </Text>
        </div>
      ))}
    </VStack>
  );
}
