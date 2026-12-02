"use client";
import { useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import { useApp } from "@/lib/store";

type Variant = "primary" | "secondary" | "ghost" | "danger";
const btn: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-dark disabled:bg-line-strong",
  secondary: "bg-surface text-ink border border-line-strong hover:bg-brand-soft",
  ghost: "text-brand hover:bg-brand-soft",
  danger: "bg-bad text-white hover:opacity-90",
};

export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...p} className={`min-h-11 rounded-[var(--radius-control)] px-4 py-2 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed ${btn[variant]} ${className}`} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[var(--radius-card)] bg-surface p-4 shadow-[var(--shadow-card)] sm:p-6 ${className}`}>{children}</section>;
}

type Tone = "info" | "ok" | "warn" | "bad" | "concept";
const tones: Record<Tone, string> = {
  info: "bg-brand-soft border-brand text-ink", ok: "bg-ok-soft border-ok text-ink", warn: "bg-warn-soft border-warn text-ink",
  bad: "bg-bad-soft border-bad text-ink", concept: "bg-concept-soft border-concept text-ink",
};
const toneIcon: Record<Tone, string> = { info: "i", ok: "✓", warn: "!", bad: "!", concept: "◇" };
const toneText: Record<Tone, string> = { info: "text-brand", ok: "text-ok", warn: "text-warn", bad: "text-bad", concept: "text-concept" };

export function Callout({ tone = "info", title, children, live }: { tone?: Tone; title?: string; children?: ReactNode; live?: boolean }) {
  return (
    <div role={live ? "alert" : undefined} className={`flex gap-3 rounded-[var(--radius-control)] border-l-4 p-3 sm:p-4 ${tones[tone]}`}>
      <span aria-hidden className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-current text-xs font-bold ${toneText[tone]}`}>{toneIcon[tone]}</span>
      <div className="min-w-0 text-[15px]">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? "mt-1 text-muted" : ""}>{children}</div>}
      </div>
    </div>
  );
}

export function Badge({ tone = "info", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone].split(" ").slice(0, 1).join(" ")} ${toneText[tone]}`}>{children}</span>;
}

export function Field({ label, other, hint, error, optional, children }: {
  label: string; other?: string; hint?: string; error?: string | null; optional?: boolean;
  children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}) {
  const id = useId(); const { t } = useApp();
  const desc = [hint ? `${id}-h` : "", error ? `${id}-e` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="block text-[15px] font-semibold">
        {label}
        {other && <span className="ml-2 text-[13px] font-normal text-muted">{other}</span>}
        {optional && <span className="ml-2 text-[13px] font-normal text-muted">({t("optional")})</span>}
      </label>
      {hint && <p id={`${id}-h`} className="mt-0.5 text-[13px] text-muted">{hint}</p>}
      <div className="mt-1.5">{children({ id, "aria-describedby": desc, "aria-invalid": error ? true : undefined })}</div>
      {error && <p id={`${id}-e`} role="alert" className="mt-1 flex gap-1.5 text-[14px] font-medium text-bad"><span aria-hidden>⚠</span>{error}</p>}
    </div>
  );
}

export const inputCls = (invalid?: boolean) =>
  `min-h-11 w-full rounded-[var(--radius-control)] border bg-surface px-3 py-2 text-[16px] ${invalid ? "border-bad border-2" : "border-line-strong"} placeholder:text-muted/70`;

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-label={label} className="h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

export function LoadingState() {
  const { t } = useApp();
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">{t("loadingTitle")}</span>
      <Skeleton className="h-8 w-2/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-40 w-full" /><Skeleton className="h-12 w-40" />
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useApp();
  return (
    <Card className="text-center">
      <p aria-hidden className="mx-auto grid size-12 place-items-center rounded-full bg-bad-soft text-2xl text-bad">!</p>
      <h2 className="mt-3 text-xl font-bold">{t("errorTitle")}</h2>
      <p className="mx-auto mt-1 max-w-md text-muted">{t("errorBody")}</p>
      <Button className="mt-4" onClick={onRetry}>{t("retry")}</Button>
    </Card>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <Card className="text-center">
      <p aria-hidden className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-2xl text-brand">◌</p>
      <h2 className="mt-3 text-xl font-bold">{title}</h2>
      <p className="mx-auto mt-1 max-w-md text-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

export function Check({ checked, onChange, children, id }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; id?: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[var(--color-brand)]" />
      <span>{children}</span>
    </label>
  );
}

export function H1({ children }: { children: ReactNode }) {
  return <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{children}</h1>;
}
