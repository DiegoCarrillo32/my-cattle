"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, Button, Divider, Heading, HStack, Input, Text, ThemeToggle } from "@/components/ui";
import {
  IconChevronDown, IconClock, IconGrid, IconHealth, IconHeart, IconLogOut,
  IconMapPin, IconReceipt, IconSearch, IconSwap, IconTag,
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
  return name
    .split(/\s+/)
    .filter((w) => w[0] === w[0]?.toUpperCase())
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase() || "GP";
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
      <Button className="cms-farm-switch" variant="soft" color="neutral" fullWidth
        leftIcon={<IconMapPin size={16} />} rightIcon={<IconChevronDown size={16} />}>
        <span>{t("app.allFarms")}</span>
      </Button>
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
            aria-label={t("app.logout")}
            title={t("app.logout")}
            onClick={() => {
              signOut();
              router.push("/login");
            }}
            style={{ color: "inherit", display: "inline-flex" }}
          >
            <IconLogOut size={17} />
          </button>
        </div>
      </div>
    </div>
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
      <HStack gap={3} align="center">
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
