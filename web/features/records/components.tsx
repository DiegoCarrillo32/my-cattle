"use client";

import { useState } from "react";
import { Card, HStack, Select, Tabs, Text, VStack } from "@/components/ui";
import { Page, QueryGate, SectionHeading } from "@/components/shell";
import { GroupedBarChart, HBarChart, LineChart } from "@/components/charts";
import { EVENT_ICON, IconClock } from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { useAnimals, useExpenses, useFarms, useTimeline, useTransactions } from "@/lib/hooks";
import { renderSummary } from "@/features/records/render";
import { lastMonths } from "@/lib/dates";
import type { EventType } from "@/lib/types";

const EVENT_FILTERS: { value: string; types: EventType[]; labelKey: string }[] = [
  { value: "transaction", types: ["transaction"], labelKey: "records.evTransactions" },
  { value: "health", types: ["health"], labelKey: "records.evHealth" },
  { value: "movement", types: ["movement"], labelKey: "records.evMovements" },
  { value: "breeding", types: ["mating", "birth"], labelKey: "records.evBreeding" },
  { value: "expense", types: ["expense"], labelKey: "records.evExpenses" },
];

export function RecordsScreen() {
  const { t } = useI18n();
  const [tab, setTab] = useState("timeline");
  return (
    <Page
      title={tab === "timeline" ? t("records.timelineTitle") : t("records.analyticsTitle")}
      subtitle={tab === "timeline" ? t("records.timelineSubtitle") : t("records.analyticsSubtitle")}
    >
      <Tabs
        value={tab}
        onChange={setTab}
        variant="pill"
        style={{ marginBottom: "var(--bds-space-6)" }}
        tabs={[
          { value: "timeline", label: t("records.tabTimeline") },
          { value: "analytics", label: t("records.tabAnalytics") },
        ]}
      />
      {tab === "timeline" ? <TimelineSection /> : <AnalyticsSection />}
    </Page>
  );
}

function TimelineSection() {
  const i18n = useI18n();
  const { t, formatDate, formatMonthYear } = i18n;
  const timelineQ = useTimeline();
  const farmsQ = useFarms();
  const timeline = timelineQ.data ?? [];
  const farms = farmsQ.data ?? [];

  const [eventFilter, setEventFilter] = useState("");
  const [farmFilter, setFarmFilter] = useState("");

  const allowedTypes = EVENT_FILTERS.find((f) => f.value === eventFilter)?.types;
  const items = timeline
    .filter((ev) => !allowedTypes || allowedTypes.includes(ev.type))
    .filter((ev) => !farmFilter || ev.farmId === farmFilter);

  const groups: Record<string, typeof items> = {};
  items.forEach((ev) => {
    const key = formatMonthYear(ev.date);
    (groups[key] = groups[key] || []).push(ev);
  });

  return (
    <QueryGate queries={[timelineQ, farmsQ]}>
      <Card variant="outline" padding="md" style={{ marginBottom: "var(--bds-space-5)" }}>
        <HStack gap={3} wrap>
          <Select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("records.allEvents")}</option>
            {EVENT_FILTERS.map((f) => <option key={f.value} value={f.value}>{t(f.labelKey)}</option>)}
          </Select>
          <Select value={farmFilter} onChange={(e) => setFarmFilter(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("records.allFarms")}</option>
            {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </Select>
        </HStack>
      </Card>

      <div className="cms-timeline">
        {Object.entries(groups).map(([month, evs]) => (
          <div key={month}>
            <Text size="sm" weight="semibold" tone="muted" className="cms-timeline-month-label">{month}</Text>
            <VStack gap={0}>
              {evs.map((ev, i) => {
                const EvIcon = EVENT_ICON[ev.type] || IconClock;
                return (
                  <div className="cms-timeline-row" key={i}>
                    <div className="cms-timeline-date">{formatDate(ev.date).split(" ")[0]}</div>
                    <div className="cms-timeline-dot"><EvIcon size={14} /></div>
                    <Text size="sm" style={{ flex: 1 }}>{renderSummary(i18n, ev)}</Text>
                  </div>
                );
              })}
            </VStack>
          </div>
        ))}
        {items.length === 0 ? <Text size="sm" tone="muted">{t("records.empty")}</Text> : null}
      </div>
    </QueryGate>
  );
}

function AnalyticsSection() {
  const { t, formatCurrency, formatMonthYear } = useI18n();
  const transactionsQ = useTransactions();
  const expensesQ = useExpenses();
  const animalsQ = useAnimals();
  const farmsQ = useFarms();
  const transactions = transactionsQ.data ?? [];
  const expenses = expensesQ.data ?? [];
  const animals = animalsQ.data ?? [];
  const farms = farmsQ.data ?? [];

  const months = lastMonths(6);
  const monthLabel = (m: string) => formatMonthYear(m + "-01");
  const incomeByMonth = months.map((m) =>
    transactions.filter((tx) => tx.type === "sale" && tx.date.startsWith(m)).reduce((s, tx) => s + tx.price, 0),
  );
  const expenseByMonth = months.map(
    (m) =>
      expenses.filter((e) => e.date.startsWith(m)).reduce((s, e) => s + e.amount, 0) +
      transactions.filter((tx) => tx.type === "purchase" && tx.date.startsWith(m)).reduce((s, tx) => s + tx.price, 0),
  );

  const soldMargins = animals
    .filter((a) => a.status === "sold")
    .map((a) => {
      const purchase = transactions.find((tx) => tx.animalId === a.id && tx.type === "purchase");
      const sale = transactions.find((tx) => tx.animalId === a.id && tx.type === "sale");
      return purchase && sale ? { label: a.tag, value: sale.price - purchase.price, color: "var(--bds-primary)" } : null;
    })
    .filter((x): x is { label: string; value: number; color: string } => x !== null);

  const headByFarm = farms.map((f, i) => ({
    label: f.name,
    value: animals.filter((a) => a.farmId === f.id && a.status === "active").length,
    color: i === 0 ? "var(--bds-primary)" : "var(--bds-success)",
  }));

  // average daily gain per calendar month across active animals (entry → today)
  const weightPoints = months.map((m) => {
    const monthEnd = m + "-28";
    const gains = animals
      .filter((a) => a.currentWeight != null && a.entryDate < monthEnd)
      .map((a) => {
        const days = Math.max(
          30,
          (new Date(monthEnd).getTime() - new Date(a.entryDate).getTime()) / 86400000,
        );
        return ((a.currentWeight as number) - a.entryWeight) / days;
      });
    const avg = gains.length ? gains.reduce((s, g) => s + g, 0) / gains.length : 0;
    return { label: monthLabel(m), value: Math.round(avg * 100) / 100 };
  });

  return (
    <QueryGate queries={[transactionsQ, expensesQ, animalsQ, farmsQ]}>
    <div className="cms-grid-2col">
      <Card variant="outline" padding="lg">
        <SectionHeading title={t("records.incomeVsExpenses")} />
        <GroupedBarChart
          categories={months.map(monthLabel)}
          series={[
            { name: t("records.income"), color: "var(--bds-success)", values: incomeByMonth },
            { name: t("records.expenses"), color: "var(--bds-danger)", values: expenseByMonth },
          ]}
          valueFormatter={formatCurrency}
        />
      </Card>

      <Card variant="outline" padding="lg">
        <SectionHeading title={t("records.marginPerAnimal")} />
        <HBarChart items={soldMargins} valueFormatter={formatCurrency} />
      </Card>

      <Card variant="outline" padding="lg">
        <SectionHeading title={t("records.headByFarm")} />
        <HBarChart items={headByFarm} valueFormatter={(v) => t("records.heads", { count: v })} />
      </Card>

      <Card variant="outline" padding="lg">
        <SectionHeading title={t("records.weightGain")} />
        <LineChart points={weightPoints} color="var(--bds-success)" />
      </Card>
    </div>
    </QueryGate>
  );
}
