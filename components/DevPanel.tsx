"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import type { AnnexStatus, CaseStage, Net, PayStatus, Screen } from "@/lib/domain";
import type { Key } from "@/lib/i18n";
import { Button } from "./ui";

function Seg<T extends string>({ label, value, opts, onPick }: { label: string; value: T; opts: [T, string][]; onPick: (v: T) => void }) {
  return (
    <fieldset className="mb-3">
      <legend className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">{label}</legend>
      <div className="flex flex-wrap gap-1">
        {opts.map(([v, l]) => (
          <button key={v} onClick={() => onPick(v)} aria-pressed={value === v}
            className={`min-h-9 rounded-md border px-2.5 text-[13px] font-semibold ${value === v ? "border-brand bg-brand text-white" : "border-line-strong bg-surface hover:bg-brand-soft"}`}>{l}</button>
        ))}
      </div>
    </fieldset>
  );
}

export function DevPanel() {
  const { s, t, patch, go, loadDemo, reset } = useApp();
  const [open, setOpen] = useState(false);
  const p = (k: Key) => t(k);
  const screens: Screen[] = ["home", "eligibility", "checklist", "form", "employer", "employerView", "fees", "review", "done", "tracker"];
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-96">
      {!open ? (
        <button onClick={() => setOpen(true)} aria-expanded={false}
          className="m-3 ml-auto flex min-h-11 items-center gap-2 rounded-full bg-concept px-4 text-[14px] font-semibold text-white shadow-lg sm:m-0">
          <span aria-hidden>◇</span>{p("devOpen")}
        </button>
      ) : (
        <div role="region" aria-label={p("devTitle")} className="max-h-[70vh] overflow-y-auto rounded-t-2xl border border-concept bg-surface p-4 shadow-2xl sm:rounded-2xl">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-concept">◇ {p("devTitle")}</h2>
            <Button variant="ghost" onClick={() => setOpen(false)} aria-expanded>{p("devHide")}</Button>
          </div>
          <Seg<Net> label={p("devNet")} value={s.net} onPick={(v) => patch({ net: v })}
            opts={[["ok", p("devNetOk")], ["loading", p("devNetLoading")], ["error", p("devNetError")]]} />
          <Seg<AnnexStatus> label={p("devAnnex")} value={s.annex} onPick={(v) => patch({ annex: v, annexRequestedAt: v === "none" ? "" : s.annexRequestedAt || new Date().toISOString() })}
            opts={[["none", p("stNone")], ["waiting", p("stWaiting")], ["received", p("stReceived")]]} />
          <Seg<PayStatus> label={p("devPay")} value={s.pay} onPick={(v) => patch({ pay: v })}
            opts={[["unpaid", p("devPayUnpaid")], ["processing", p("devPayProcessing")], ["failed", p("devPayFailed")], ["paid", p("devPayPaid")]]} />
          <Seg<CaseStage> label={p("devCase")} value={s.caseStage} onPick={(v) => patch({ caseStage: v, ...(v !== "none" && !s.submittedAt ? { submittedAt: new Date().toISOString() } : {}) })}
            opts={[["none", p("devCaseNone")], ["verifying", p("devCaseVerify")], ["certificate", p("devCaseCert")], ["formal", p("devCaseFormal")],
              ["material", p("devCaseMaterial")], ["appear", p("devCaseAppear")], ["decision", p("devCaseDecision")]]} />
          <Seg<"ok" | "fail"> label={p("devSend")} value={s.sendFail ? "fail" : "ok"} onPick={(v) => patch({ sendFail: v === "fail" })}
            opts={[["ok", p("devSendOk")], ["fail", p("devSendFail")]]} />
          <div className="mb-3">
            <label htmlFor="dev-screen" className="mb-1 block text-xs font-bold uppercase tracking-wide text-muted">{p("devScreens")}</label>
            <select id="dev-screen" value={s.screen} onChange={(e) => go(e.target.value as Screen)} className="min-h-10 w-full rounded-md border border-line-strong bg-surface px-2">
              {screens.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={loadDemo}>{p("devDemo")}</Button>
            <Button variant="secondary" onClick={reset}>{p("devReset")}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
