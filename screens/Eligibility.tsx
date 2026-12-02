"use client";
import { daysBetween, type Situation } from "@/lib/domain";
import type { Key } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { Button, Callout, Card, Field, H1, inputCls } from "@/components/ui";

const SITS: [Situation, Key, Key][] = [
  ["employee", "sitEmployee", "sitEmployeeD"], ["student", "sitStudent", "sitStudentD"],
  ["family", "sitFamily", "sitFamilyD"], ["transfer", "sitTransfer", "sitTransferD"],
];

function Radio({ name, checked, onChange, title, desc }: { name: string; checked: boolean; onChange: () => void; title: string; desc?: string }) {
  return (
    <label className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border-2 p-3 ${checked ? "border-brand bg-brand-soft" : "border-line hover:border-line-strong"}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1 size-5 accent-[var(--color-brand)]" />
      <span><span className="block font-semibold">{title}</span>{desc && <span className="block text-[14px] text-muted">{desc}</span>}</span>
    </label>
  );
}

export function Eligibility() {
  const { s, t, patch, go } = useApp();
  const days = s.staysUntil ? daysBetween(s.staysUntil, new Date()) : null;
  const answered = s.inPoland !== "" && s.situation !== "" && (s.inPoland === "no" || s.situation === "transfer" || !!s.staysUntil);

  let verdict: { tone: "ok" | "warn" | "bad"; title: string; body: string; canGo: boolean } | null = null;
  if (s.inPoland === "no") verdict = { tone: "bad", title: t("eligAbroadTitle"), body: t("eligAbroadBody"), canGo: false };
  else if (s.situation === "transfer") verdict = { tone: "warn", title: t("eligPaperTitle"), body: t("eligPaperBody"), canGo: false };
  else if (answered && days !== null) {
    verdict = days < 0 ? { tone: "bad", title: t("eligExpiredTitle"), body: t("eligExpiredBody"), canGo: false }
      : days < 14 ? { tone: "warn", title: t("eligUrgentTitle"), body: t("eligUrgentBody", { n: days }), canGo: true }
      : { tone: "ok", title: t("eligOkTitle"), body: t("eligOkBody", { n: days }), canGo: true };
  }

  return (
    <div className="space-y-6">
      <div><H1>{t("eligTitle")}</H1><p className="mt-2 text-muted">{t("eligLead")}</p></div>
      <Card className="space-y-6">
        <fieldset>
          <legend className="font-semibold">{t("qInPoland")}</legend>
          <p className="mb-2 text-[14px] text-muted">{t("qInPolandHint")}</p>
          <div className="grid grid-cols-2 gap-3">
            <Radio name="inPl" checked={s.inPoland === "yes"} onChange={() => patch({ inPoland: "yes" })} title={t("yes")} />
            <Radio name="inPl" checked={s.inPoland === "no"} onChange={() => patch({ inPoland: "no" })} title={t("no")} />
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-semibold">{t("qSituation")}</legend>
          <div className="grid gap-3">
            {SITS.map(([v, ti, d]) => <Radio key={v} name="sit" checked={s.situation === v} onChange={() => patch({ situation: v })} title={t(ti)} desc={t(d)} />)}
          </div>
        </fieldset>
        {s.situation !== "transfer" && s.inPoland !== "no" && (
          <Field label={t("qStayEnd")} hint={t("qStayEndHint")}>
            {(a) => <input {...a} type="date" value={s.staysUntil} onChange={(e) => patch({ staysUntil: e.target.value })} className={`${inputCls()} sm:max-w-xs`} />}
          </Field>
        )}
      </Card>
      <div aria-live="polite">
        {verdict && <Callout tone={verdict.tone} title={verdict.title} live={verdict.tone !== "ok"}>{verdict.body}</Callout>}
        {!verdict && <p className="text-[14px] text-muted">{t("eligNeedAnswers")}</p>}
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => go("home")}>{t("back")}</Button>
        <Button disabled={!verdict?.canGo} onClick={() => go("checklist")}>{t("eligContinue")}</Button>
      </div>
    </div>
  );
}
