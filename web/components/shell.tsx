"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Alert, Avatar, Button, Divider, Heading, HStack, Input, Text, ThemeToggle } from "@/components/ui";
import {
  IconClock, IconGrid, IconHealth, IconHeart, IconLogOut,
  IconMapPin, IconMore, IconReceipt, IconSearch, IconSwap, IconTag,
} from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { useSession } from "@/lib/session";

const NAV_ITEMS = [
  { key: "dashboard", href: "/", Icon: IconGrid },
  { key: "animals", href: "/animals", Icon: IconTag },
  { key: "transactions", href: "/transactions", Icon: IconSwap },
  { key: "health", href: "/health", Icon: IconHealth },
  { key: "breeding", href: "/breeding", Icon: IconHeart },
  { key: "farms", href: "/farms", Icon: IconMapPin },
  { key: "expenses", href: "/expenses", Icon: IconReceipt },
  { key: "records", href: "/records", Icon: IconClock },
];

function accountMark(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const initials = words.length === 1 ? words[0].slice(0, 2) : words.slice(0, 2).map((w) => w[0]).join("");
  return initials.toUpperCase();
}

export function Sidebar() {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const { account, user, signOut } = useSession();
  return (
    <div className="cms-sidebar">
      <div className="cms-account">
        <div className="cms-account-mark">{accountMark(account.name)}</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <Text size="sm" weight="semibold" truncate>{account.name}</Text>
          <Text size="xs" tone="muted">{t("app.accountKind")}</Text>
        </div>
      </div>
      <nav className="cms-nav">
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.key} href={item.href} className={"cms-navitem" + (active ? " active" : "")} aria-label={t(`nav.${item.key}`)}>
              <item.Icon size={18} />
              <span>{t(`nav.${item.key}`)}</span>
            </Link>
          );
        })}
      </nav>
      <div className="cms-sidebar-footer">
        <Divider />
        <div className="cms-user">
          <Avatar name={user.name} size="sm" />
          <div style={{ minWidth: 0, flex: 1 }}>
            <Text size="sm" weight="medium" truncate>{user.name}</Text>
            <Text size="xs" tone="muted">{user.role}</Text>
          </div>
          <button
            className="cms-logout"
            aria-label={t("app.logout")}
            title={t("app.logout")}
            onClick={() => {
              signOut();
              router.push("/login");
            }}
          >
            <IconLogOut size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---- mobile bottom tab bar (shown ≤860px, sidebar hidden there) ---- */

const TABBAR_ITEMS = NAV_ITEMS.slice(0, 4);
const MORE_ITEMS = NAV_ITEMS.slice(4);

export function MobileTabBar() {
  const { t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => setMoreOpen(false), [pathname]);

  const moreActive = MORE_ITEMS.some((item) => pathname.startsWith(item.href));

  return (
    <>
      {moreOpen ? <div className="cms-tabbar-backdrop" onClick={() => setMoreOpen(false)} /> : null}
      {moreOpen ? (
        <div className="cms-tabbar-sheet">
          {MORE_ITEMS.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link key={item.key} href={item.href} className={"cms-navitem" + (active ? " active" : "")}>
                <item.Icon size={18} />
                <span>{t(`nav.${item.key}`)}</span>
              </Link>
            );
          })}
          <Divider />
          <div className="cms-user">
            <Avatar name={user.name} size="sm" />
            <div style={{ minWidth: 0, flex: 1 }}>
              <Text size="sm" weight="medium" truncate>{user.name}</Text>
              <Text size="xs" tone="muted">{user.role}</Text>
            </div>
            <button
              className="cms-logout"
              aria-label={t("app.logout")}
              title={t("app.logout")}
              onClick={() => {
                signOut();
                router.push("/login");
              }}
            >
              <IconLogOut size={17} />
            </button>
          </div>
        </div>
      ) : null}
      <nav className="cms-tabbar">
        {TABBAR_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link key={item.key} href={item.href} className={"cms-tabbar-item" + (active ? " active" : "")}>
              <item.Icon size={20} />
              <span>{t(`nav.${item.key}`)}</span>
            </Link>
          );
        })}
        <button
          className={"cms-tabbar-item" + (moreActive ? " active" : "")}
          onClick={() => setMoreOpen((v) => !v)}
          aria-label={t("nav.more")}
          aria-expanded={moreOpen}
        >
          <IconMore size={20} />
          <span>{t("nav.more")}</span>
        </button>
      </nav>
    </>
  );
}

export function TopBar({
  title,
  subtitle,
  actions,
  search,
  onSearch,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  search?: string;
  onSearch?: (v: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="cms-topbar">
      <div>
        <Heading as="h1" size="lg">{title}</Heading>
        {subtitle ? <Text size="sm" tone="muted">{subtitle}</Text> : null}
      </div>
      <HStack gap={3} align="center" className="cms-topbar-tools">
        {search !== undefined ? (
          <Input
            className="cms-search"
            inputSize="sm"
            leftElement={<IconSearch size={16} />}
            placeholder={search}
            onChange={(e) => onSearch?.(e.target.value)}
          />
        ) : null}
        {actions}
        <ThemeToggle label={t("app.title")} />
      </HStack>
    </div>
  );
}

export function Page({
  title,
  subtitle,
  actions,
  search,
  onSearch,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  search?: string;
  onSearch?: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="cms-main">
      <TopBar title={title} subtitle={subtitle} actions={actions} search={search} onSearch={onSearch} />
      <div className="cms-content">{children}</div>
    </div>
  );
}

/* ---- shared blocks ---- */

// Minimal load/error gate over React Query results (§6.4-14 reads).
export function QueryGate({
  queries,
  children,
}: {
  queries: { isLoading: boolean; isError: boolean }[];
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  if (queries.some((q) => q.isError)) return <Alert tone="danger">{t("app.loadError")}</Alert>;
  if (queries.some((q) => q.isLoading)) return <Text size="sm" tone="muted">{t("app.loading")}</Text>;
  return <>{children}</>;
}

export function StatCard({
  label,
  value,
  sub,
  tone,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  tone?: "muted" | "success" | "danger" | "primary";
  icon?: React.ReactNode;
}) {
  return (
    <div className="bds-card bds-card--outline bds-card--pad-lg cms-statcard">
      <HStack justify="between" align="start">
        <Text size="sm" tone="muted" weight="medium">{label}</Text>
        {icon ? <div className="cms-stat-icon">{icon}</div> : null}
      </HStack>
      <Heading as="h3" size="2xl" style={{ marginTop: "var(--bds-space-2)" }}>{value}</Heading>
      {sub ? (
        <Text size="sm" tone={tone === "muted" || !tone ? "muted" : tone === "primary" ? "primary" : tone} style={{ marginTop: "var(--bds-space-1)" }}>
          {sub}
        </Text>
      ) : null}
    </div>
  );
}

export function SectionHeading({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <HStack justify="between" align="center" style={{ marginBottom: "var(--bds-space-4)" }}>
      <Heading as="h3" size="md">{title}</Heading>
      {action}
    </HStack>
  );
}

export function BreedChips({ composition }: { composition: Record<string, number> | null }) {
  const entries = Object.entries(composition || {});
  return (
    <HStack gap={1} wrap>
      {entries.map(([breed, pct]) => (
        <span key={breed} className="bds-tag bds-badge--neutral bds-badge--outline" style={{ fontSize: "var(--bds-text-xs)" }}>
          {breed} {pct}%
        </span>
      ))}
    </HStack>
  );
}
