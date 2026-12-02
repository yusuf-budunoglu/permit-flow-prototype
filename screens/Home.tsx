"use client";
import { useApp, fmtTime } from "@/lib/store";
import { Button, Card, H1 } from "@/components/ui";

export function Home() {
  const { s, t, go, hasDraft } = useApp();
  const cards = [["homeCard1T", "homeCard1"], ["homeCard2T", "homeCard2"], ["homeCard3T", "homeCard3"]] as const;
  return (
    <div className="space-y-6">
      <div>
        <H1>{t("homeTitle")}</H1>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t("homeLead")}</p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        {hasDraft && (
          <Button onClick={() => go(s.situation ? "form" : "eligibility")} className="sm:flex-1">
            <span className="block">{t("homeResume")}</span>
            <span className="block text-[13px] font-normal opacity-90">{t("homeResumeSub", { time: fmtTime(s.savedAt, s.lang) })}</span>
          </Button>
        )}
        <Button variant={hasDraft ? "secondary" : "primary"} onClick={() => go("eligibility")} className="sm:flex-1">{t("homeStart")}</Button>
        <Button variant="secondary" onClick={() => go("tracker")} className="sm:flex-1">
          <span className="block">{t("homeTrack")}</span>
          <span className="block text-[13px] font-normal text-muted">{t("homeTrackSub")}</span>
        </Button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {cards.map(([ti, b], i) => (
          <li key={ti}>
            <Card className="h-full">
              <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand">{i + 1}</span>
              <h2 className="mt-3 text-base font-bold">{t(ti)}</h2>
              <p className="mt-1 text-[15px] text-muted">{t(b)}</p>
            </Card>
          </li>
        ))}
      </ul>
      <p className="text-[14px] text-muted">{t("homeNote")}</p>
    </div>
  );
}
