"use client";
import { useState } from "react";
import type { CaseStage } from "@/lib/domain";
import type { Key } from "@/lib/i18n";
import { fmtDate, useApp } from "@/lib/store";
import { Badge, Button, Callout, Card, Check, EmptyState, H1, Progress } from "@/components/ui";

const STAGE_IDX: Record<Exclude<CaseStage, "none">, number> = { verifying: 1, certificate: 2, formal: 3, material: 3, appear: 4, decision: 5 };
const STAGE_LABELS: Key[] = ["sg1", "sg2", "sg3", "sg4", "sg5"];

function Respond({ items }: { items: Key[] }) {
  const { s, t, patch } = useApp();
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const all = items.every((k) => ready[k]);
  return (
    <div className="mt-4 space-y-3">
      <h3 className="font-bold">{t("respondTitle")}</h3>
      <Callout tone="concept" title={t("conceptTag")}>{t("respondConcept")}</Callout>
      <div>{items.map((k) => <Check key={k} checked={!!ready[k]} onChange={(v) => setReady({ ...ready, [k]: v })}>{t(k)}</Check>)}</div>
      {s.respondedReady ? <Callout tone="ok" live>{t("respondSent")}</Callout>
        : <Button disabled={!all} onClick={() => patch({ respondedReady: true })}>{t("respondSend")}</Button>}
    </div>
  );
}

export function Tracker() {
  const { s, t, go } = useApp();
  const stage: CaseStage = s.caseStage === "none" && s.submittedAt ? "verifying" : s.caseStage;
  if (stage === "none") {
    return <EmptyState title={t("trEmptyT")} body={t("trEmptyD")} action={<Button onClick={() => go("eligibility")}>{t("homeStart")}</Button>} />;
  }
  const idx = STAGE_IDX[stage];
  const deadline = new Date(Date.now() + 7 * 86_400_000); // illustrative: real deadline is in the summons
  const ref = `DEMO-${new Date(s.submittedAt || Date.now()).getFullYear()}-${(s.submittedAt || "000000").replace(/\D/g, "").slice(-6)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <H1>{t("trTitle")}</H1>
        <p className="text-[14px] text-muted">{t("trCase")} <span className="font-mono">{ref}</span></p>
      </div>
      <Card>
        <p className="mb-2 text-[13px] font-bold uppercase tracking-wide text-muted">{t("trStage")}</p>
        <Progress value={(idx / 5) * 100} label={t(STAGE_LABELS[Math.max(0, idx - 1)])} />
        <ol className="mt-3 grid grid-cols-5 gap-1 text-center text-[11px] font-semibold sm:text-[13px]">
          {STAGE_LABELS.map((k, i) => <li key={k} aria-current={i + 1 === idx ? "step" : undefined} className={i + 1 === idx ? "text-brand" : i + 1 < idx ? "text-ok" : "text-muted"}>{i + 1 < idx ? "✓ " : ""}{t(k)}</li>)}
        </ol>
      </Card>

      {stage === "verifying" && <Callout tone="info" title={t("nVerifyT")}>{t("nVerifyD")}</Callout>}
      {stage === "certificate" && (
        <Callout tone="ok" title={t("nCertT")}>{t("nCertD")}<div className="mt-3"><Button variant="secondary">{t("nCertBtn")}</Button></div></Callout>
      )}

      {stage === "formal" && (
        <Card className="border-2 border-bad">
          <Callout tone="bad" live title={t("nFormalT")}>{t("nFormalD")}</Callout>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div><dt className="text-[13px] font-semibold text-muted">{t("deadline")}</dt><dd className="font-bold">{fmtDate(deadline, s.lang)} <Badge tone="bad">{t("deadlineIn", { n: 7 })}</Badge></dd></div>
            <div><dt className="text-[13px] font-semibold text-muted">{t("consequence")}</dt><dd>{t("consequenceFormal")}</dd></div>
          </dl>
          <Respond items={["mFormal1", "mFormal2", "mFormal3"]} />
        </Card>
      )}

      {stage === "material" && (
        <Card className="border-2 border-warn">
          <Callout tone="warn" live title={t("nMaterialT")}>{t("nMaterialD")}</Callout>
          <dl className="mt-4"><dt className="text-[13px] font-semibold text-muted">{t("consequence")}</dt><dd>{t("consequenceMaterial")}</dd></dl>
          <Respond items={["mMat1", "mMat2"]} />
        </Card>
      )}

      {stage === "appear" && (
        <Card>
          <Callout tone="warn" title={t("nAppearT")}>{t("nAppearD")}</Callout>
          <dl className="mt-4"><dt className="text-[13px] font-semibold text-muted">{t("visitDate")}</dt><dd>{t("visitNote")}</dd></dl>
          <h3 className="mt-4 font-bold">{t("bring")}</h3>
          <ul className="mt-1 list-disc pl-5 text-muted"><li>{t("bringPassport")}</li><li>{t("bringSummons")}</li><li>{t("bringCopies")}</li></ul>
        </Card>
      )}

      {stage === "decision" && (
        <Card>
          <Callout tone="ok" title={t("nDecisionT")}>{t("nDecisionD")}</Callout>
          <p className="mt-4 text-[15px] text-muted">{t("cardFeeReminder")}</p>
        </Card>
      )}

      <Button variant="secondary" onClick={() => go("home")}>{t("home")}</Button>
    </div>
  );
}
