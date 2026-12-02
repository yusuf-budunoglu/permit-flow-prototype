"use client";
import { useRef, useState } from "react";
import { checkFile, needsAnnex, stepFields, validateStep, type FileCheck, type FormData, type Situation } from "@/lib/domain";
import type { Key } from "@/lib/i18n";
import { fmtDate, fmtTime, useApp } from "@/lib/store";
import { Button, Callout, Card, Field, H1, inputCls } from "@/components/ui";

type TextKey = Exclude<keyof FormData, "passportFile" | "photoFile">;
interface Def { k: TextKey; label: Key; other: Key; type?: string; hint?: Key; auto?: string }

const DEFS: Record<TextKey, Def> = {
  given: { k: "given", label: "fGiven", other: "fGivenPl", auto: "given-name" }, surname: { k: "surname", label: "fSurname", other: "fSurnamePl", hint: "fSurnameHint", auto: "family-name" },
  dob: { k: "dob", label: "fDob", other: "fDobPl", type: "date", auto: "bday" }, nationality: { k: "nationality", label: "fNationality", other: "fNationalityPl", auto: "country-name" },
  passportNo: { k: "passportNo", label: "fPassportNo", other: "fPassportNoPl", hint: "fPassportNoHint" }, passportExp: { k: "passportExp", label: "fPassportExp", other: "fPassportExpPl", type: "date" },
  street: { k: "street", label: "fStreet", other: "fStreetPl", auto: "street-address" }, city: { k: "city", label: "fCity", other: "fCityPl", auto: "address-level2" },
  postal: { k: "postal", label: "fPostal", other: "fPostalPl", hint: "fPostalHint", auto: "postal-code" }, phone: { k: "phone", label: "fPhone", other: "fPhonePl", type: "tel", hint: "fPhoneHint", auto: "tel" },
  email: { k: "email", label: "fEmail", other: "fEmailPl", type: "email", auto: "email" },
  employer: { k: "employer", label: "fEmployer", other: "fEmployerPl" }, position: { k: "position", label: "fPosition", other: "fPositionPl" },
  university: { k: "university", label: "fUniversity", other: "fUniversityPl" }, programme: { k: "programme", label: "fProgramme", other: "fProgrammePl" },
  sponsor: { k: "sponsor", label: "fSponsor", other: "fSponsorPl" }, relation: { k: "relation", label: "fRelation", other: "fRelationPl" },
};

function UploadSlot({ slot }: { slot: "passport" | "photo" }) {
  const { s, t, patchForm } = useApp();
  const ref = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState<FileCheck | null>(null);
  const [busy, setBusy] = useState(false);
  const meta = slot === "passport" ? s.form.passportFile : s.form.photoFile;
  const field = slot === "passport" ? "passportFile" : "photoFile";
  const onPick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    const bad = await checkFile(slot, file);
    setBusy(false); setErr(bad);
    if (!bad) patchForm({ [field]: { name: file.name, size: file.size } });
    if (ref.current) ref.current.value = "";
  };
  const id = `up-${slot}`;
  return (
    <div className={`rounded-[var(--radius-control)] border-2 p-4 ${err ? "border-bad bg-bad-soft" : meta ? "border-ok bg-ok-soft" : "border-dashed border-line-strong"}`}>
      <label htmlFor={id} className="block font-semibold">{t(slot === "passport" ? "upPassport" : "upPhoto")}</label>
      <input ref={ref} id={id} type="file" accept={slot === "passport" ? "application/pdf" : "image/jpeg"} className="sr-only" onChange={(e) => onPick(e.target.files?.[0])}
        aria-describedby={`${id}-s`} />
      <div id={`${id}-s`} aria-live="polite" className="mt-2 text-[14px]">
        {busy ? <span className="text-muted">…</span> : err ? <span role="alert" className="font-medium text-bad">⚠ {t(err.key, err.params)}</span>
          : meta ? <span className="font-medium text-ok">✓ {meta.name} · {(meta.size / 1048576).toFixed(1)} MB · {t("upOk")}</span>
          : <span className="text-muted">{t("upMissing")}</span>}
      </div>
      <div className="mt-3 flex gap-2">
        <Button variant="secondary" onClick={() => ref.current?.click()}>{meta ? t("upReplace") : t("upChoose")}</Button>
        {meta && <Button variant="ghost" onClick={() => patchForm({ [field]: undefined })}>{t("upRemove")}</Button>}
      </div>
    </div>
  );
}

export function FormFlow() {
  const { s, t, patch, patchForm, go } = useApp();
  const sit = (s.situation || "employee") as Situation;
  const step = s.formStep;
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [attempted, setAttempted] = useState(false);
  const titles: Key[] = ["sPersonal", "sStay", sit === "student" ? "sStudy" : sit === "family" ? "sFamily" : "sWork", "sDocs"];
  const errors = validateStep(step, s.form, sit, s.staysUntil);
  const shown = (k: string) => attempted || touched.has(k);
  const errCount = Object.keys(errors).length;
  const expiry = new Date(new Date(s.savedAt || Date.now()).getTime() + 45 * 86_400_000);

  const text = (k: TextKey) => {
    const d = DEFS[k]; const e = errors[k] && shown(k) ? t(errors[k]!, { date: fmtDate(s.staysUntil || new Date(), s.lang) }) : null;
    return (
      <Field key={k} label={t(d.label)} other={t(d.other)} hint={d.hint ? t(d.hint) : undefined} error={e}>
        {(a) => k === "relation" ? (
          <select {...a} value={s.form.relation} onChange={(ev) => patchForm({ relation: ev.target.value })} onBlur={() => setTouched(new Set(touched).add(k))} className={inputCls(!!e)}>
            <option value="">{t("relChoose")}</option><option value="spouse">{t("relSpouse")}</option><option value="child">{t("relChild")}</option>
          </select>
        ) : (
          <input {...a} type={d.type ?? "text"} autoComplete={d.auto} value={s.form[k] as string} inputMode={k === "phone" ? "tel" : undefined}
            onChange={(ev) => patchForm({ [k]: ev.target.value })} onBlur={() => setTouched(new Set(touched).add(k))} className={`${inputCls(!!e)} ${d.type === "date" ? "sm:max-w-xs" : ""}`} />
        )}
      </Field>
    );
  };

  const next = () => {
    setAttempted(true);
    if (errCount) { document.getElementById("form-errors")?.focus(); return; }
    setAttempted(false); setTouched(new Set());
    if (step < 3) { patch({ formStep: step + 1 }); window.scrollTo({ top: 0 }); }
    else go(needsAnnex(sit) ? "employer" : "fees");
  };
  const prev = () => { if (step === 0) go("checklist"); else { patch({ formStep: step - 1 }); setAttempted(false); } };

  return (
    <div className="space-y-5">
      <div>
        <H1>{t("formTitle")}</H1>
        <ol className="mt-4 flex gap-1.5" aria-label={t("formTitle")}>
          {titles.map((k, i) => (
            <li key={k} className="flex-1" aria-current={i === step ? "step" : undefined}>
              <div className={`h-1.5 rounded-full ${i < step ? "bg-ok" : i === step ? "bg-brand" : "bg-line"}`} />
              <span className={`mt-1 block truncate text-[12px] font-semibold ${i === step ? "text-ink" : "text-muted"}`}>{i < step ? "✓ " : ""}{t(k)}</span>
            </li>
          ))}
        </ol>
      </div>

      <Card className="space-y-5">
        <h2 className="text-xl font-bold">{t(titles[step])}</h2>
        {step === 0 && <Callout tone="info">{t("plNote")}</Callout>}
        {attempted && errCount > 0 && (
          <div id="form-errors" tabIndex={-1} role="alert"><Callout tone="bad" title={t("stepErrors", { n: errCount })}>{t("fixHint")}</Callout></div>
        )}
        {step < 3 && <div className="grid gap-5 sm:grid-cols-2">{stepFields(step, sit).map((k) => <div key={k} className={["street", "employer", "sponsor", "university"].includes(k) ? "sm:col-span-2" : ""}>{text(k as TextKey)}</div>)}</div>}
        {step === 3 && (
          <div className="space-y-4">
            <p className="text-muted">{t("upLead")}</p>
            <ul className="list-disc pl-5 text-[14px] text-muted"><li>{t("tip1")}</li><li>{t("tip2")}</li><li>{t("tip3")}</li></ul>
            <UploadSlot slot="passport" /><UploadSlot slot="photo" />
            {attempted && (errors.passportFile || errors.photoFile) && <p role="alert" className="text-[14px] font-medium text-bad">⚠ {t("upMissing")}</p>}
          </div>
        )}
      </Card>

      <p className="text-[13px] text-muted" aria-live="polite">
        {s.savedAt ? `✓ ${t("savedAt", { time: fmtTime(s.savedAt, s.lang) })}. ` : ""}{t("draftExpires", { date: fmtDate(expiry, s.lang) })}
      </p>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={prev}>{t("back")}</Button>
        <Button onClick={next}>{t("next")}</Button>
      </div>
    </div>
  );
}

