import type { ReactNode } from "react";
import { X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type Tone = "green" | "blue" | "red" | "amber" | "dark" | "plain";

const toneMap: Record<Tone, string> = {
  green: "bg-trust-50 text-trust-700 border-trust-100",
  blue: "bg-blue-50 text-blue border-blue-100",
  red: "bg-red-50 text-warn border-red-100",
  amber: "bg-amber-50 text-amber-700 border-amber-100",
  dark: "bg-ink text-white border-ink",
  plain: "bg-white text-ink border-line"
};

export function PageHeader({
  title,
  subtitle,
  action
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h1 className="text-[1.55rem] font-extrabold leading-tight text-ink">{title}</h1>
        {subtitle ? <p className="mt-1 text-[0.95rem] leading-snug text-slate-600">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}

export function Card({
  children,
  className = "",
  tone = "plain"
}: {
  children: ReactNode;
  className?: string;
  tone?: Tone;
}) {
  return <section className={`rounded-lg border p-4 shadow-sm ${toneMap[tone]} ${className}`}>{children}</section>;
}

export function Button({
  children,
  onClick,
  to,
  variant = "primary",
  className = "",
  type = "button"
}: {
  children: ReactNode;
  onClick?: () => void;
  to?: string;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
  type?: "button" | "submit";
}) {
  const styles = {
    primary: "bg-trust-600 text-white hover:bg-trust-700",
    secondary: "bg-white text-ink border border-line hover:border-trust-500",
    danger: "bg-warn text-white hover:bg-red-700",
    ghost: "bg-transparent text-trust-700 hover:bg-trust-50"
  };
  const content = (
    <span
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );

  if (to) {
    return <a href={to}>{content}</a>;
  }

  return (
    <button type={type} onClick={onClick} className="contents">
      {content}
    </button>
  );
}

export function IconBadge({ icon: Icon, tone = "green" }: { icon: LucideIcon; tone?: Tone }) {
  return (
    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg border ${toneMap[tone]}`}>
      <Icon className="h-5 w-5" />
    </span>
  );
}

export function Modal({
  title,
  children,
  onClose
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/45 px-3 pb-3 sm:items-center sm:justify-center">
      <div className="w-full max-w-md rounded-xl bg-white p-4 shadow-soft">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 place-items-center rounded-lg border border-line text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StatusPill({ children, tone = "green" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-extrabold ${toneMap[tone]}`}>
      {children}
    </span>
  );
}

export function ProgressBar({ value, tone = "green" }: { value: number; tone?: "green" | "blue" | "red" }) {
  const color = tone === "green" ? "bg-trust-600" : tone === "blue" ? "bg-blue" : "bg-warn";
  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(4, Math.min(value, 100))}%` }} />
    </div>
  );
}
