"use client";
import { checklistFor, type ChecklistItem, type Situation } from "@/lib/domain";
import { useApp } from "@/lib/store";
import { Button, Callout, Card, Check, H1, Progress } from "@/components/ui";

export function Checklist() {
  const { s, t, patch, go } = useApp();
  const sit = (s.situation || "employee") as Situation;
  const { now, later } = checklistFor(sit);
  const done = now.filter((i) => s.checked[i.id]).length;
  const toggle = (id: string, v: boolean) => patch({ checked: { ...s.checked, [id]: v } }, { draft: true });

  const list = (items: ChecklistItem[], tick: boolean) => (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={i.id} className="py-1">
          {tick ? (
            <Check checked={!!s.checked[i.id]} onChange={(v) => toggle(i.id, v)}>
              <span className="block font-semibold">{t(i.label)}</span><span className="block text-[14px] text-muted">{t(i.desc)}</span>
            </Check>
          ) : (
            <div className="flex gap-3 py-2"><span aria-hidden className="mt-1 size-5 shrink-0 rounded-full border-2 border-line-strong" />
              <span><span className="block font-semibold">{t(i.label)}</span><span className="block text-[14px] text-muted">{t(i.desc)}</span></span></div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="space-y-6">
      <div><H1>{t("checkTitle")}</H1><p className="mt-2 text-muted">{t("checkLead")}</p></div>
      <Card>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-lg font-bold">{t("checkNow")}</h2>
          <span className="text-[14px] font-semibold text-muted" aria-live="polite">{t("checkProgress", { done, total: now.length })}</span>
        </div>
        <Progress value={(done / now.length) * 100} label={t("checkProgress", { done, total: now.length })} />
        <div className="mt-3">{list(now, true)}</div>
        {sit === "family" && <div className="mt-3"><Callout tone="warn">{t("checkVerify")}</Callout></div>}
      </Card>
      <Card>
        <h2 className="mb-2 text-lg font-bold">{t("checkLater")}</h2>
        {list(later, false)}
      </Card>
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => go("eligibility")}>{t("back")}</Button>
        <Button onClick={() => go("form")}>{t("checkStart")}</Button>
      </div>
    </div>
  );
}
