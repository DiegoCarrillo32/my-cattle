"use client";

import Link from "next/link";
import { Badge, Button, Card, Text, VStack, HStack } from "@/components/ui";
import { Page, QueryGate, SectionHeading, StatCard } from "@/components/shell";
import { GroupedBarChart, HBarChart } from "@/components/charts";
import {
  EVENT_ICON, IconArrowDownRight, IconArrowUpRight, IconChart, IconClock, IconPlus, IconTag,
} from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { useAnimals, useExpenses, useFarms, useMatings, useMovements, useHealthEvents, useTimeline, useTransactions } from "@/lib/hooks";
import { renderSummary } from "@/features/records/render";
import { isoDaysAgo, isoToday, lastMonths } from "@/lib/dates";

export function DashboardScreen() {
  const i18n = useI18n();
  const { t, formatCurrency, formatDateLong, formatMonthYear } = i18n;
  const farms = useFarms().data ?? [];
  const animals = useAnimals().data ?? [];
  const transactions = useTransactions().data ?? [];
  const expenses = useExpenses().data ?? [];
  const matings = useMatings().data ?? [];
  const movements = useMovements().data ?? [];
  const healthEvents = useHealthEvents().data ?? [];
  // useTimeline aggregates every read on this screen, so it gates them all
  const timelineQ = useTimeline();
  const timeline = timelineQ.data ?? [];

  const today = isoToday();
  const windowStart = isoDaysAgo(30);
  const inWindow = (d: string) => d >= windowStart && d <= today;

  const activeHeads = animals.filter((a) => a.status === "active").length;
  const incomeWindow = transactions.filter((tx) => tx.type === "sale" && inWindow(tx.date)).reduce((s, tx) => s + tx.price, 0);
  const expenseWindow = expenses.filter((e) => inWindow(e.date)).reduce((s, e) => s + e.amount, 0);
  const margin = incomeWindow - expenseWindow;
  const pendingMatings = matings.filter((m) => m.result === "pending").length;

  const months = lastMonths(6);
  const monthLabel = (m: string) => formatMonthYear(m + "-01");
  const expenseByMonth = months.map((m) => expenses.filter((e) => e.date.startsWith(m)).reduce((s, e) => s + e.amount, 0));
  const incomeByMonth = months.map((m) => transactions.filter((tx) => tx.type === "sale" && tx.date.startsWith(m)).reduce((s, tx) => s + tx.price, 0));

  const recentEvents = timeline.slice(0, 6);
  const headByFarm = farms.map((f) => ({
    label: f.name,
    value: animals.filter((a) => a.farmId === f.id && a.status === "active").length,
    color: "var(--bds-primary)",
  }));

  const noHealth60 = animals.filter(
    (a) => a.status === "active" && !healthEvents.some((h) => h.animalId === a.id && h.date >= isoDaysAgo(60)),
  ).length;
  const movementsThisMonth = movements.filter((m) => m.date.startsWith(today.slice(0, 7))).length;

  return (
    <Page
      title={t("dashboard.title")}
      subtitle={t("dashboard.updated", { date: formatDateLong(today) })}
      actions={
        <Link href="/animals/new">
          <Button leftIcon={<IconPlus size={16} />} variant="solid" color="primary">{t("dashboard.newAnimal")}</Button>
        </Link>
      }
    >
      <QueryGate queries={[timelineQ]}>
      <div className="cms-grid-4" style={{ marginBottom: "var(--bds-space-6)" }}>
        <StatCard label={t("dashboard.activeHeads")} value={activeHeads} sub={t("dashboard.inFarms", { count: farms.length })} icon={<IconTag size={18} />} />
        <StatCard label={t("dashboard.income30")} value={formatCurrency(incomeWindow)} sub={t("dashboard.fromSales")} tone="success" icon={<IconArrowUpRight size={18} />} />
        <StatCard label={t("dashboard.expenses30")} value={formatCurrency(expenseWindow)} sub={t("dashboard.expensesSub")} tone="danger" icon={<IconArrowDownRight size={18} />} />
        <StatCard label={t("dashboard.margin30")} value={formatCurrency(margin)} sub={margin >= 0 ? t("dashboard.positive") : t("dashboard.negative")} tone={margin >= 0 ? "success" : "danger"} icon={<IconChart size={18} />} />
      </div>

      <div className="cms-grid-2col">
        <Card variant="outline" padding="lg">
          <SectionHeading title={t("dashboard.incomeVsExpenses")} />
          <GroupedBarChart
            categories={months.map(monthLabel)}
            series={[
              { name: t("dashboard.income"), color: "var(--bds-success)", values: incomeByMonth },
              { name: t("dashboard.expenses"), color: "var(--bds-danger)", values: expenseByMonth },
            ]}
            valueFormatter={formatCurrency}
          />
        </Card>

        <Card variant="outline" padding="lg">
          <SectionHeading
            title={t("dashboard.recentActivity")}
            action={<Link href="/records"><Text size="sm" tone="primary">{t("app.viewAll")}</Text></Link>}
          />
          <VStack gap={0}>
            {recentEvents.map((ev, i) => {
              const EvIcon = EVENT_ICON[ev.type] || IconClock;
              return (
                <div className="cms-activity-row" key={i}>
                  <div className="cms-activity-icon"><EvIcon size={16} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Text size="sm" truncate>{renderSummary(i18n, ev)}</Text>
                    <Text size="xs" tone="subtle">{i18n.formatDate(ev.date)}</Text>
                  </div>
                </div>
              );
            })}
          </VStack>
        </Card>
      </div>

      <div className="cms-grid-2col" style={{ marginTop: "var(--bds-space-6)" }}>
        <Card variant="outline" padding="lg">
          <SectionHeading title={t("dashboard.headByFarm")} />
          <HBarChart items={headByFarm} valueFormatter={(v) => t("dashboard.heads", { count: v })} />
        </Card>
        <Card variant="outline" padding="lg">
          <SectionHeading title={t("dashboard.pending")} />
          <VStack gap={3}>
            <HStack justify="between" align="center">
              <Text size="sm">{t("dashboard.pendingPregnancies")}</Text>
              <Badge tone="warning" variant="soft">{pendingMatings}</Badge>
            </HStack>
            <HStack justify="between" align="center">
              <Text size="sm">{t("dashboard.noHealth60")}</Text>
              <Badge tone="danger" variant="soft">{noHealth60}</Badge>
            </HStack>
            <HStack justify="between" align="center">
              <Text size="sm">{t("dashboard.movementsThisMonth")}</Text>
              <Badge tone="neutral" variant="soft">{movementsThisMonth}</Badge>
            </HStack>
          </VStack>
        </Card>
      </div>
      </QueryGate>
    </Page>
  );
}
