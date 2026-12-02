"use client";
import { useEffect } from "react";
import { feesFor, type Situation } from "@/lib/domain";
import { useApp } from "@/lib/store";
import { Badge, Button, Callout, Card, H1 } from "@/components/ui";

export function Fees() {
  const { s, t, patch, go } = useApp();
  const sit = (s.situation || "employee") as Situation;
  const { state, card } = feesFor(sit);
  const total = state + card;

  // "processing" resolves by itself to paid, so the reviewer sees the transition.
  useEffect(() => {
    if (s.pay !== "processing") return;
    const id = setTimeout(() => patch({ pay: "paid" }, { draft: true }), 1500);
    return () => clearTimeout(id);
  }, [s.pay, patch]);

  const row = (label: string, desc: string, amount: number) => (
    <div className="flex items-start justify-between gap-4 py-3">
      <div><p className="font-semibold">{label}</p><p className="text-[14px] text-muted">{desc}</p></div>
      <p className="whitespace-nowrap font-bold tabular-nums">{amount} PLN</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div><H1>{t("feeTitle")}</H1><p className="mt-2 text-muted">{t("feeLead")}</p></div>
      <Card>
        <div className="divide-y divide-line">
          {row(t("feeState"), t("feeStateD"), state)}
          {row(t("feeCard"), t("feeCardD"), card)}
          <div className="flex justify-between py-3 text-lg font-bold"><span>{t("feeTotal")}</span><span className="tabular-nums">{total} PLN</span></div>
        </div>
        <div className="mt-2" aria-live="polite">
          {s.pay === "unpaid" && <Button onClick={() => patch({ pay: "processing" })}>{t("feePayNow", { amount: total })}</Button>}
          {s.pay === "processing" && <Callout tone="info"><span role="status">{t("feeProcessing")}</span></Callout>}
          {s.pay === "failed" && (
            <div className="space-y-3">
              <Callout tone="bad" live title={t("feeFailed")} />
              <Button onClick={() => patch({ pay: "processing" })}>{t("retry")}</Button>
            </div>
          )}
          {s.pay === "paid" && (
            <div className="space-y-3">
              <Callout tone="ok" title={t("feePaid")} />
              <div>
                <p className="mb-1 text-[13px] font-bold uppercase tracking-wide text-muted">{t("feeFiles")}</p>
                <ul className="space-y-1 text-[14px]">
                  <li><Badge tone="ok">✓</Badge> oplata_{state}.pdf <span className="text-muted">({t("feeReceipt")})</span></li>
                  <li><Badge tone="ok">✓</Badge> oplata_karta_{card}.pdf <span className="text-muted">({t("feeReceipt")})</span></li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </Card>
      <p className="text-[14px] text-muted">{t("feeLate")}</p>
      <Callout tone="concept" title={t("conceptTag")}>{t("feeConcept")}</Callout>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => go(s.situation === "family" ? "form" : "employer")}>{t("back")}</Button>
        <Button onClick={() => go("review")} disabled={s.pay !== "paid"}>{t("next")}</Button>
      </div>
    </div>
  );
}
