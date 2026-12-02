"use client";
import { useState } from "react";
import { MIN_GROSS_PAY, needsAnnex } from "@/lib/domain";
import { fmtTime, useApp } from "@/lib/store";
import { Badge, Button, Callout, Card, Check, EmptyState, Field, H1, inputCls } from "@/components/ui";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Employer() {
  const { s, t, patch, go } = useApp();
  const [email, setEmail] = useState(s.employerEmail);
  const [err, setErr] = useState(false);
  const [editing, setEditing] = useState(false);
  const [sent, setSent] = useState("");
  const student = s.situation === "student";

  if (!needsAnnex(s.situation)) {
    return <EmptyState title={t("empFamilySkip")} body="" action={<Button onClick={() => go("fees")}>{t("empContinue")}</Button>} />;
  }
  const send = () => {
    if (!EMAIL.test(email)) { setErr(true); return; }
    setErr(false); setEditing(false); setSent(email);
    patch({ employerEmail: email, annex: s.annex === "received" ? "received" : "waiting", annexRequestedAt: new Date().toISOString() }, { draft: true });
  };
  const status = { none: ["info", t("stNone")], waiting: ["warn", t("stWaiting")], received: ["ok", t("stReceived")] } as const;
  const [tone, label] = status[s.annex];

  return (
    <div className="space-y-6">
      <div><H1>{t(student ? "empTitleStudent" : "empTitleEmployee")}</H1><p className="mt-2 text-muted">{t("empWhy")}</p></div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{t("empStatus")}</h2>
          <span aria-live="polite"><Badge tone={tone}>{s.annex === "received" ? "✓ " : s.annex === "waiting" ? "… " : ""}{label}</Badge></span>
        </div>

        {(s.annex === "none" || editing) && (
          <>
            <Field label={t(student ? "empEmailStudent" : "empEmail")} error={err ? t("eEmail") : null}>
              {(a) => <input {...a} type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls(err)} placeholder="hr@company.com" />}
            </Field>
            <Button onClick={send}>{t("empSend")}</Button>
          </>
        )}

        {s.annex === "waiting" && !editing && (
          <>
            <p aria-live="polite">{sent ? t("empSent", { email: s.employerEmail }) : s.employerEmail}</p>
            <p className="text-[14px] text-muted">{t("empWaitingSince", { time: fmtTime(s.annexRequestedAt || new Date().toISOString(), s.lang) })}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => { setSent(s.employerEmail); patch({ annexRequestedAt: new Date().toISOString() }); }}>{t("empRemind")}</Button>
              <Button variant="ghost" onClick={() => setEditing(true)}>{t("empChange")}</Button>
              <Button variant="ghost" onClick={() => go("employerView")}>{t("empPreview")}</Button>
            </div>
          </>
        )}

        {s.annex === "received" && <Callout tone="ok">{t("empReceivedBody")}</Callout>}
      </Card>

      <Card>
        <h2 className="text-base font-bold">{t("empNeeds")}</h2>
        <p className="mt-1 text-[15px] text-muted">{t("empNeedsList")}</p>
        <h3 className="mt-4 text-base font-bold">{t("empMessage")}</h3>
        <p className="mt-1 rounded-lg bg-canvas p-3 text-[14px] italic text-muted">{t("empMessageBody")}</p>
      </Card>

      <Callout tone="concept" title={t("conceptTag")}>{t("empConcept")}</Callout>

      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => go("form")}>{t("back")}</Button>
        <Button onClick={() => go("fees")} disabled={false}>{t("empContinue")}</Button>
      </div>
    </div>
  );
}

export function EmployerView() {
  const { s, t, patch, go } = useApp();
  const [place, setPlace] = useState(s.form.city ? `${s.form.city}` : "");
  const [hours, setHours] = useState("40");
  const [pay, setPay] = useState("");
  const [decl, setDecl] = useState(false);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(s.annex === "received");
  const h = Number(hours); const p = Number(pay);
  const errs = { place: !place.trim(), hours: !(h >= 1 && h <= 60), pay: !pay || p < MIN_GROSS_PAY, decl: !decl };
  const bad = Object.values(errs).some(Boolean);
  const sign = () => { setTried(true); if (bad) return; setDone(true); patch({ annex: "received" }); };

  return (
    <div className="space-y-6">
      <Callout tone="concept" title={t("conceptTag")}>{t("evLead")}</Callout>
      <H1>{t("evTitle")}</H1>
      <Card className="space-y-5">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-[13px] font-semibold text-muted">{t("evEmployee")}</dt><dd>{s.form.given} {s.form.surname || "—"}</dd></div>
          <div><dt className="text-[13px] font-semibold text-muted">{t("evPosition")}</dt><dd>{s.form.position || "—"}</dd></div>
        </dl>
        <Field label={t("evPlace")} error={tried && errs.place ? t("eRequired") : null}>{(a) => <input {...a} value={place} onChange={(e) => setPlace(e.target.value)} className={inputCls(tried && errs.place)} />}</Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("evHours")} error={tried && errs.hours ? t("eHours") : null}>{(a) => <input {...a} type="number" inputMode="numeric" value={hours} onChange={(e) => setHours(e.target.value)} className={inputCls(tried && errs.hours)} />}</Field>
          <Field label={t("evPay")} error={tried && errs.pay ? t("ePayMin") : null}>{(a) => <input {...a} type="number" inputMode="numeric" value={pay} onChange={(e) => setPay(e.target.value)} className={inputCls(tried && errs.pay)} placeholder="5200" />}</Field>
        </div>
        <div>
          <Check checked={decl} onChange={setDecl}>{t("evDecl")}</Check>
          {tried && errs.decl && <p role="alert" className="text-[14px] font-medium text-bad">⚠ {t("eDecl")}</p>}
        </div>
        {done ? <Callout tone="ok" live>{t("evDone")}</Callout> : <Button onClick={sign}>{t("evSign")}</Button>}
      </Card>
      <Button variant="secondary" onClick={() => go("employer")}>{t("evBack")}</Button>
    </div>
  );
}
