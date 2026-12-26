import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import type { DetectionCategory } from "@cloakprompt/shared";
import { categoryTone } from "./category-styles";

type ButtonVariant = "primary" | "secondary" | "ghost" | "emerald" | "amber" | "danger";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "shield-btn-primary",
  secondary: "shield-btn-secondary",
  ghost: "shield-btn-ghost",
  emerald: "shield-btn-emerald",
  amber: "shield-btn-amber",
  danger: "shield-btn-danger",
};

const BADGE_TONES = {
  amber: "shield-badge-amber",
  indigo: "shield-badge-indigo",
  slate: "shield-badge-slate",
} as const;

export function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-7">
      <h1 className="shield-page-title">{title}</h1>
      <p className="shield-page-subtitle">{subtitle}</p>
    </header>
  );
}

export function ShieldCard({
  title,
  subtitle,
  children,
  className = "",
  headerRight,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  headerRight?: ReactNode;
}) {
  return (
    <section className={`shield-card ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="shield-card-title">{title}</h2>
          {subtitle ? <p className="shield-card-subtitle">{subtitle}</p> : null}
        </div>
        {headerRight}
      </div>
      {children}
    </section>
  );
}

export function ShieldButton({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type="button"
      className={`shield-btn ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function ShieldInput({
  mono = false,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { mono?: boolean }) {
  return (
    <input
      className={`shield-input ${mono ? "shield-input-mono" : ""} ${className}`}
      {...props}
    />
  );
}

export function ShieldSelect({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={`shield-select-wrap relative ${className}`}>
      <select className="shield-input shield-select" {...props} />
      <ChevronDown size={16} strokeWidth={1.75} className="shield-select-chevron" aria-hidden />
    </div>
  );
}

export function Switch({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="shield-toggle"
      data-on={on ? "true" : "false"}
      onClick={() => onChange(!on)}
    >
      <span className="shield-toggle-knob" />
    </button>
  );
}

export function ShieldToggle({
  on,
  onChange,
  label,
  helper,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
  helper?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div className="min-w-0">
        <p className="shield-field-label">{label}</p>
        {helper ? <p className="shield-helper mt-0.5">{helper}</p> : null}
      </div>
      <Switch on={on} onChange={onChange} label={label} />
    </div>
  );
}

export function CategoryBadge({
  category,
  children,
}: {
  category: DetectionCategory;
  children: ReactNode;
}) {
  return <span className={BADGE_TONES[categoryTone(category)]}>{children}</span>;
}

export function ShieldCategoryToggle({
  category,
  label,
  on,
  onChange,
}: {
  category: DetectionCategory;
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="shield-toggle-row" data-on={on ? "true" : "false"}>
      <span className="shield-toggle-row-label">
        <span className={`shield-dot shield-dot-${categoryTone(category)}`} aria-hidden />
        {label}
      </span>
      <Switch on={on} onChange={onChange} label={label} />
    </div>
  );
}
