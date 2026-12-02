"use client";
import type { ReactNode } from "react";
import { useApp } from "@/lib/store";
import type { Screen } from "@/lib/domain";
import { ErrorState, LoadingState, Progress } from "./ui";
import { DevPanel } from "./DevPanel";

const FLOW: Screen[] = ["eligibility", "checklist", "form", "employer", "fees", "review"];

export function Shell({ children }: { children: ReactNode }) {
  const { s, t, patch, go } = useApp();
  const idx = FLOW.indexOf(s.screen === "employerView" ? "employer" : s.screen);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:p-3">{t("skip")}</a>
      <div role="note" className="bg-ink px-4 py-2 text-center text-[13px] font-medium text-white">{t("banner")}</div>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <button onClick={() => go("home")} className="flex min-h-11 items-center gap-2 rounded-md text-left" aria-label={`${t("appName")}, ${t("home")}`}>
            <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-brand text-sm font-bold text-white">PF</span>
            <span className="text-lg font-bold">{t("appName")}</span>
          </button>
          <div className="flex items-center gap-1" role="group" aria-label="Language">
            {(["en", "pl"] as const).map((l) => (
              <button key={l} onClick={() => patch({ lang: l })} aria-pressed={s.lang === l} lang={l}
                className={`min-h-11 min-w-11 rounded-md px-3 text-sm font-bold ${s.lang === l ? "bg-brand text-white" : "text-ink hover:bg-brand-soft"}`}>{l.toUpperCase()}</button>
            ))}
          </div>
        </div>
        {idx >= 0 && (
          <div className="mx-auto max-w-3xl px-4 pb-3">
            <p className="mb-1.5 text-[13px] font-medium text-muted">{t("step", { n: idx + 1, total: FLOW.length })}</p>
            <Progress value={((idx + 1) / FLOW.length) * 100} label={t("step", { n: idx + 1, total: FLOW.length })} />
          </div>
        )}
      </header>
      <main id="main" tabIndex={-1} className="mx-auto max-w-3xl px-4 pb-32 pt-6 sm:pt-8">
        {s.net === "loading" ? <LoadingState /> : s.net === "error" ? <ErrorState onRetry={() => patch({ net: "ok" })} /> : children}
      </main>
      <DevPanel />
    </>
  );
}
