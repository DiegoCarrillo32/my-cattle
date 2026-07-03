"use client";

// Minimal component kit over the imported BDS stylesheet (app/bds.css).
// Class names follow the design system's BEM conventions.

import React, { createContext, useContext, useEffect, useState } from "react";

type Tone = "primary" | "neutral" | "success" | "danger" | "warning";

const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

/* ---------- layout & typography ---------- */

export function Stack({
  direction = "column",
  gap = 0,
  align,
  justify,
  wrap,
  style,
  className,
  children,
}: {
  direction?: "row" | "column";
  gap?: number;
  align?: string;
  justify?: string;
  wrap?: boolean;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) {
  const justifyMap: Record<string, string> = { between: "space-between", start: "flex-start", end: "flex-end", center: "center" };
  const alignMap: Record<string, string> = { start: "flex-start", end: "flex-end", center: "center", stretch: "stretch" };
  return (
    <div
      className={cx("bds-stack", className)}
      style={{
        flexDirection: direction,
        gap: `calc(var(--bds-space-1) * ${gap})`,
        alignItems: align ? alignMap[align] ?? align : undefined,
        justifyContent: justify ? justifyMap[justify] ?? justify : undefined,
        flexWrap: wrap ? "wrap" : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
export const HStack = (p: Omit<React.ComponentProps<typeof Stack>, "direction">) => (
  <Stack direction="row" align={p.align ?? "center"} {...p} />
);
export const VStack = (p: Omit<React.ComponentProps<typeof Stack>, "direction">) => <Stack direction="column" {...p} />;

export function Text({
  size = "md",
  weight,
  tone,
  truncate,
  align,
  as: As = "p",
  style,
  className,
  children,
}: {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  weight?: "normal" | "medium" | "semibold" | "bold";
  tone?: "muted" | "subtle" | "primary" | "danger" | "success";
  truncate?: boolean;
  align?: "center" | "left" | "right";
  as?: React.ElementType;
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <As
      className={cx(
        "bds-text",
        `bds-text--${size}`,
        weight && `bds-weight--${weight}`,
        tone && `bds-tone--${tone}`,
        truncate && "bds-truncate",
        className,
      )}
      style={{ textAlign: align, ...style }}
    >
      {children}
    </As>
  );
}

const HEADING_SIZE: Record<string, string> = {
  sm: "var(--bds-text-md)",
  md: "var(--bds-text-lg)",
  lg: "var(--bds-text-xl)",
  xl: "var(--bds-text-2xl)",
  "2xl": "var(--bds-text-3xl)",
};
export function Heading({
  as: As = "h2",
  size = "md",
  style,
  className,
  children,
}: {
  as?: React.ElementType;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <As className={cx("bds-heading", className)} style={{ fontSize: HEADING_SIZE[size], ...style }}>
      {children}
    </As>
  );
}

export function Divider({ label, style }: { label?: string; style?: React.CSSProperties }) {
  if (label) {
    return (
      <div className="bds-divider-label" style={style}>
        {label}
      </div>
    );
  }
  return <hr className="bds-divider bds-divider--horizontal" style={style} />;
}

/* ---------- surfaces ---------- */

export function Card({
  variant = "outline",
  padding = "md",
  style,
  className,
  children,
}: {
  variant?: "outline" | "elevated" | "soft";
  padding?: "none" | "sm" | "md" | "lg";
  style?: React.CSSProperties;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cx("bds-card", `bds-card--${variant}`, `bds-card--pad-${padding}`, className)} style={style}>
      {children}
    </div>
  );
}

export function Badge({
  tone = "primary",
  variant = "soft",
  children,
}: {
  tone?: Tone;
  variant?: "soft" | "solid" | "outline";
  children?: React.ReactNode;
}) {
  return <span className={cx("bds-badge", "bds-badge--md", `bds-badge--${tone}`, `bds-badge--${variant}`)}>{children}</span>;
}

export function Tag({
  tone = "neutral",
  variant = "soft",
  children,
}: {
  tone?: Tone;
  variant?: "soft" | "solid" | "outline";
  children?: React.ReactNode;
}) {
  return (
    <span className={cx("bds-tag", "bds-badge--" + tone, variant === "outline" ? "bds-badge--outline" : `bds-badge--${variant}`)}>
      {children}
    </span>
  );
}

export function Avatar({ name, size = "md" }: { name: string; size?: "xs" | "sm" | "md" | "lg" }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      className={cx("bds-avatar", `bds-avatar--${size}`)}
      style={{ background: "var(--bds-primary-soft)", color: "var(--bds-primary-soft-text)" }}
    >
      <span className="bds-avatar__fallback">{initials}</span>
    </span>
  );
}

export function Alert({ tone = "primary", children }: { tone?: "primary" | "neutral" | "success" | "warning" | "danger"; children?: React.ReactNode }) {
  const status = tone === "primary" || tone === "neutral" ? "info" : tone;
  return (
    <div className={cx("bds-alert", `bds-alert--${status}`, "bds-alert--soft")}>
      <div className="bds-alert__body">{children}</div>
    </div>
  );
}

/* ---------- buttons ---------- */

export function Button({
  variant = "solid",
  color = "primary",
  size = "md",
  fullWidth,
  leftIcon,
  rightIcon,
  className,
  style,
  type = "button",
  disabled,
  onClick,
  children,
}: {
  variant?: "solid" | "soft" | "outline" | "ghost";
  color?: "primary" | "neutral" | "success" | "danger";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cx("bds-btn", `bds-btn--${size}`, `bds-btn--${color}`, `bds-btn--${variant}`, fullWidth && "bds-btn--full", className)}
      style={style}
    >
      {leftIcon ? <span className="bds-btn__icon">{leftIcon}</span> : null}
      {children}
      {rightIcon ? <span className="bds-btn__icon">{rightIcon}</span> : null}
    </button>
  );
}

/* ---------- forms ---------- */

export function FormField({
  label,
  isRequired,
  helperText,
  style,
  children,
}: {
  label: string;
  isRequired?: boolean;
  helperText?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}) {
  return (
    <label className="bds-field" style={style}>
      <span className="bds-field__label">
        {label}
        {isRequired ? <span className="bds-field__required">*</span> : null}
      </span>
      {children}
      {helperText ? <span className="bds-field__help">{helperText}</span> : null}
    </label>
  );
}

export function Input({
  inputSize = "md",
  leftElement,
  className,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  inputSize?: "sm" | "md";
  leftElement?: React.ReactNode;
  className?: string;
}) {
  const input = (
    <input
      {...rest}
      className={cx("bds-input", `bds-input--${inputSize}`, leftElement ? "bds-input--has-left" : className)}
    />
  );
  if (!leftElement) return input;
  return (
    <div className={cx("bds-input-group", className)}>
      <span className="bds-input-group__addon bds-input-group__addon--left">{leftElement}</span>
      {input}
    </div>
  );
}

export function Select({
  className,
  style,
  children,
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cx("bds-select-wrap", className)} style={style}>
      <select {...rest} className="bds-input bds-input--md bds-select" style={{ width: "100%" }}>
        {children}
      </select>
      <span className="bds-select__chevron">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
  );
}

export function RadioGroup({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="bds-radio-group">
      {options.map((o) => (
        <label key={o.value} className="bds-choice">
          <input
            className="bds-choice__input"
            type="radio"
            name={name}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          <span className="bds-radio__box">
            <span className="bds-radio__dot" />
          </span>
          <span className="bds-choice__label">{o.label}</span>
        </label>
      ))}
    </div>
  );
}

/* ---------- table ---------- */

export function Table({ children }: { children?: React.ReactNode }) {
  return (
    <div className="bds-table-wrap" style={{ border: "none" }}>
      <table className="bds-table bds-table--md bds-table--line bds-table--hover">{children}</table>
    </div>
  );
}
export const Thead = ({ children }: { children?: React.ReactNode }) => <thead>{children}</thead>;
export const Tbody = ({ children }: { children?: React.ReactNode }) => <tbody>{children}</tbody>;
export const Tr = ({ children }: { children?: React.ReactNode }) => <tr>{children}</tr>;
export const Th = ({ children, className }: { children?: React.ReactNode; className?: string }) => <th className={cx("bds-th", className)}>{children}</th>;
export const Td = ({ children, className }: { children?: React.ReactNode; className?: string }) => <td className={cx("bds-td", className)}>{children}</td>;

/* ---------- tabs ---------- */

export function Tabs({
  value,
  onChange,
  variant = "line",
  tabs,
  style,
}: {
  value: string;
  onChange: (v: string) => void;
  variant?: "line" | "soft" | "pill";
  tabs: { value: string; label: string }[];
  style?: React.CSSProperties;
}) {
  return (
    <div className={cx("bds-tablist", `bds-tablist--${variant}`)} role="tablist" style={style}>
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={t.value === value}
          className={cx("bds-tab", t.value === value && "bds-tab--active")}
          onClick={() => onChange(t.value)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- theme ---------- */

const ThemeContext = createContext<{ theme: string; toggle: () => void }>({ theme: "light", toggle: () => {} });

export function ThemeProvider({ children }: { children?: React.ReactNode }) {
  const [theme, setTheme] = useState("light");
  useEffect(() => {
    const stored = window.localStorage.getItem("bds-theme");
    if (stored === "dark") setTheme("dark");
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    window.localStorage.setItem("bds-theme", theme);
  }, [theme]);
  return (
    <ThemeContext.Provider value={{ theme, toggle: () => setTheme((t) => (t === "light" ? "dark" : "light")) }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeToggle({ label }: { label: string }) {
  const { theme, toggle } = useContext(ThemeContext);
  return (
    <button className="bds-btn bds-btn--sm bds-btn--neutral bds-btn--ghost" onClick={toggle} aria-label={label} title={label}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        {theme === "light" ? (
          <>
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
          </>
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
        )}
      </svg>
    </button>
  );
}
