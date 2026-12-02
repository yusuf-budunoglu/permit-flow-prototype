"use client";
import type { Key } from "@/lib/i18n";
import { fmtTime, useApp } from "@/lib/store";
import { Badge, Button, Callout, Card, EmptyState, H1 } from "@/components/ui";

const STEPS: [Key, Key, Key][] = [["n1T", "n1D", "n1W"], ["n2T", "n2D", "n2W"], ["n3T", "n3D", "n3W"], ["n4T", "n4D", "n4W"], ["n5T", "n5D", "n5W"]];

export function Timeline() {
  const { t } = useApp();
  return (
    <ol className="space-y-0">
      {STEPS.map(([ti, d, w], i) => (
        <li key={ti} className="relative flex gap-4 pb-6 last:pb-0">
          {i < STEPS.length - 1 && <span aria-hidden className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 bg-line" />}
          <span aria-hidden className="z-10 grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">{i + 1}</span>
          <div>
            <p className="font-semibold">{t(ti)} <Badge tone={w === "n5W" ? "info" : "warn"}>{t(w)}</Badge></p>
            <p className="text-[15px] text-muted">{t(d)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Done() {
  const { s, t, go } = useApp();
  if (!s.submittedAt) return <EmptyState title={t("trEmptyT")} body={t("trEmptyD")} action={<Button onClick={() => go("home")}>{t("home")}</Button>} />;
  const ref = `DEMO-${new Date(s.submittedAt).getFullYear()}-${s.submittedAt.replace(/\D/g, "").slice(-6)}`;
  return (
    <div className="space-y-6">
      <div className="text-center">
        <p aria-hidden className="mx-auto grid size-14 place-items-center rounded-full bg-ok-soft text-3xl text-ok">✓</p>
        <div className="mt-3"><H1>{t("doneTitle")}</H1></div>
        <p className="mt-2 text-muted">{t("doneLead")}</p>
      </div>
      <Card className="border-2 border-dashed border-line-strong">
        <h2 className="text-base font-bold">{t("upoTitle")}</h2>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          <div><dt className="text-[13px] font-semibold text-muted">{t("upoRef")}</dt><dd className="font-mono">{ref}</dd></div>
          <div><dt className="text-[13px] font-semibold text-muted">{t("upoAt")}</dt><dd>{fmtTime(s.submittedAt, s.lang)}</dd></div>
        </dl>
        <p className="mt-3 text-[14px] text-muted">{t("upoNote")}</p>
      </Card>
      <Card>
        <h2 className="mb-4 text-lg font-bold">{t("nextTitle")}</h2>
        <Timeline />
      </Card>
      <Callout tone="warn">{t("n1D")}</Callout>
      <Button onClick={() => go("tracker")}>{t("nextTrack")}</Button>
    </div>
  );
}
