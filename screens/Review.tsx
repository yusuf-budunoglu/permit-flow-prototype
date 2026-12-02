"use client";
import { useEffect, useRef, useState } from "react";
import { countFormErrors, needsAnnex, type Screen, type Situation } from "@/lib/domain";
import type { Key } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { Button, Callout, Card, Check, H1 } from "@/components/ui";

function Block({ title, edit, children }: { title: string; edit: Screen; children: React.ReactNode }) {
  const { t, go, patch } = useApp();
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-base font-bold">{title}</h2>
        <Button variant="ghost" onClick={() => { if (edit === "form") patch({ formStep: 0 }); go(edit); }}>{t("edit")}</Button>
      </div>
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2 [&_dt]:text-[13px] [&_dt]:font-semibold [&_dt]:text-muted [&_dd]:break-words">{children}</dl>
    </Card>
  );
}

export function Review() {
  const { s, t, patch, go } = useApp();
  const [modal, setModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const modalBtn = useRef<HTMLButtonElement>(null);
  const sit = (s.situation || "employee") as Situation;
  const f = s.form;
  const missing = countFormErrors(f, sit, s.staysUntil);
  const none = t("revNone");
  const blockers: { key: string; text: string; to: Screen }[] = [];
  if (missing) blockers.push({ key: "form", text: t("bForm", { n: missing }), to: "form" });
  if (!f.passportFile || !f.photoFile) blockers.push({ key: "docs", text: t("bDocs"), to: "form" });
  if (needsAnnex(sit) && s.annex !== "received") blockers.push({ key: "annex", text: t("bAnnex"), to: "employer" });
  if (s.pay !== "paid") blockers.push({ key: "fees", text: t("bFees"), to: "fees" });
  if (!s.confirmed) blockers.push({ key: "confirm", text: t("bConfirm"), to: "review" });
  const canSend = blockers.length === 0;

  useEffect(() => { if (modal) modalBtn.current?.focus(); }, [modal]);

  const submit = () => {
    setSending(true); setFailed(false);
    setTimeout(() => {
      setSending(false);
      if (s.sendFail) { setFailed(true); setModal(false); return; } // reviewers: "Sending" in the state panel
      patch({ submittedAt: new Date().toISOString(), caseStage: "verifying", respondedReady: false });
      setModal(false); go("done");
    }, 1200);
  };
  const annexLabel: Record<string, Key> = { none: "stNone", waiting: "stWaiting", received: "stReceived" };

  return (
    <div className="space-y-6">
      <div><H1>{t("revTitle")}</H1><p className="mt-2 text-muted">{t("revLead")}</p></div>
      <Block title={t("sPersonal")} edit="form">
        <div><dt>{t("fGiven")}</dt><dd>{f.given || none}</dd></div><div><dt>{t("fSurname")}</dt><dd>{f.surname || none}</dd></div>
        <div><dt>{t("fDob")}</dt><dd>{f.dob || none}</dd></div><div><dt>{t("fPassportNo")}</dt><dd>{f.passportNo || none}</dd></div>
      </Block>
      <Block title={t("sStay")} edit="form">
        <div><dt>{t("fStreet")}</dt><dd>{f.street || none}</dd></div><div><dt>{t("fCity")}</dt><dd>{[f.postal, f.city].filter(Boolean).join(" ") || none}</dd></div>
        <div><dt>{t("fPhone")}</dt><dd>{f.phone || none}</dd></div><div><dt>{t("fEmail")}</dt><dd>{f.email || none}</dd></div>
      </Block>
      <Block title={t("revDocs")} edit="form">
        <div><dt>{t("upPassport")}</dt><dd>{f.passportFile?.name ?? none}</dd></div><div><dt>{t("upPhoto")}</dt><dd>{f.photoFile?.name ?? none}</dd></div>
      </Block>
      {needsAnnex(sit) && <Block title={t("revAnnex")} edit="employer"><div><dt>{t("empStatus")}</dt><dd>{t(annexLabel[s.annex])}</dd></div><div><dt>E-mail</dt><dd>{s.employerEmail || none}</dd></div></Block>}
      <Block title={t("revFees")} edit="fees"><div><dt>{t("feeTotal")}</dt><dd>{s.pay === "paid" ? t("feePaid") : t("bFees")}</dd></div></Block>

      <Card className="space-y-3">
        <Check checked={s.confirmed} onChange={(v) => patch({ confirmed: v })}>{t("revConfirm")}</Check>
        {canSend ? <Callout tone="ok" title={t("revReady")} /> : (
          <Callout tone="warn" title={t("revBlockers")}>
            <ul className="mt-1 space-y-1">
              {blockers.filter((b) => b.key !== "confirm").map((b) => (
                <li key={b.key}><button className="min-h-9 text-left font-medium text-brand underline underline-offset-2" onClick={() => go(b.to)}>{b.text}</button></li>
              ))}
              {!s.confirmed && <li>{t("bConfirm")}</li>}
            </ul>
          </Callout>
        )}
        {failed && <Callout tone="bad" live title={t("revFailed")} />}
      </Card>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => go("fees")}>{t("back")}</Button>
        <Button disabled={!canSend} onClick={() => setModal(true)}>{t("revSend")}</Button>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-ink/60 p-0 sm:place-items-center sm:p-4" onKeyDown={(e) => e.key === "Escape" && !sending && setModal(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="m-t" className="w-full max-w-md rounded-t-2xl bg-surface p-6 sm:rounded-2xl">
            <h2 id="m-t" className="text-xl font-bold">{t("modalTitle")}</h2>
            <p className="mt-2 text-muted">{t("modalBody")}</p>
            <div className="mt-5 flex gap-3">
              <Button variant="secondary" onClick={() => setModal(false)} disabled={sending}>{t("cancel")}</Button>
              <button ref={modalBtn} onClick={submit} disabled={sending} className="min-h-11 rounded-[var(--radius-control)] bg-brand px-4 text-[15px] font-semibold text-white hover:bg-brand-dark disabled:bg-line-strong">
                {sending ? t("revSending") : t("modalSign")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
