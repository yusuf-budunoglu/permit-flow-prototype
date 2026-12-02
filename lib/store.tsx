"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { translate, type Key, type Lang } from "./i18n";
import {
  DRAFT_DAYS, demoForm, emptyForm, type AnnexStatus, type CaseStage, type FormData, type Net, type PayStatus, type Screen, type Situation,
} from "./domain";

export interface State {
  lang: Lang; screen: Screen; net: Net;
  inPoland: "" | "yes" | "no"; situation: Situation | ""; staysUntil: string;
  checked: Record<string, boolean>;
  form: FormData; formStep: number;
  employerEmail: string; annex: AnnexStatus; annexRequestedAt: string;
  pay: PayStatus; confirmed: boolean;
  submittedAt: string; caseStage: CaseStage; respondedReady: boolean; sendFail: boolean;
  savedAt: string;
}

const initial: State = {
  lang: "en", screen: "home", net: "ok", inPoland: "", situation: "", staysUntil: "", checked: {},
  form: emptyForm, formStep: 0, employerEmail: "", annex: "none", annexRequestedAt: "", pay: "unpaid", confirmed: false,
  submittedAt: "", caseStage: "none", respondedReady: false, sendFail: false, savedAt: "",
};

const KEY = "permit-flow-prototype.v1";
const SCREENS: Screen[] = ["home", "eligibility", "checklist", "form", "employer", "employerView", "fees", "review", "done", "tracker"];

interface Ctx {
  s: State; ready: boolean;
  t: (k: Key, p?: Record<string, string | number>) => string;
  patch: (p: Partial<State>, opts?: { draft?: boolean }) => void;
  patchForm: (p: Partial<FormData>) => void;
  go: (screen: Screen) => void;
  loadDemo: () => void; reset: () => void;
  hasDraft: boolean; draftExpiry: Date | null;
}

const C = createContext<Ctx | null>(null);
export const useApp = () => { const c = useContext(C); if (!c) throw new Error("useApp outside provider"); return c; };

const demoState: Partial<State> = {
  inPoland: "yes", situation: "employee", staysUntil: new Date(Date.now() + 40 * 86_400_000).toISOString().slice(0, 10),
  form: demoForm, formStep: 3, employerEmail: "hr@example.com", annex: "received", pay: "paid", confirmed: false,
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    let st = initial;
    try { const raw = localStorage.getItem(KEY); if (raw) st = { ...initial, ...JSON.parse(raw) }; } catch { /* ignore broken storage */ }
    const [route, query = ""] = window.location.hash.replace(/^#\/?/, "").split("?");
    if (query.includes("demo")) st = { ...st, ...demoState, ...(route === "tracker" ? { submittedAt: new Date().toISOString() } : {}) };
    // Deep links for reviewers and screenshots, e.g. #/tracker?demo&stage=formal&lang=pl
    const q = new URLSearchParams(query);
    const stage = q.get("stage") as CaseStage | null, annex = q.get("annex") as AnnexStatus | null, pay = q.get("pay") as PayStatus | null, net = q.get("net") as Net | null;
    if (stage) st = { ...st, caseStage: stage, submittedAt: st.submittedAt || new Date().toISOString() };
    if (annex) st = { ...st, annex, annexRequestedAt: new Date(Date.now() - 3 * 3_600_000).toISOString() };
    if (pay) st = { ...st, pay };
    if (net) st = { ...st, net };
    if (q.get("lang") === "pl") st = { ...st, lang: "pl" };
    if (q.get("sit")) st = { ...st, situation: q.get("sit") as Situation };
    if (SCREENS.includes(route as Screen)) st = { ...st, screen: route as Screen };
    setS(st); loaded.current = true; setReady(true);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ }
    document.documentElement.lang = s.lang;
    if (window.location.hash.replace(/^#\/?/, "").split("?")[0] !== s.screen) history.replaceState(null, "", `#/${s.screen}`);
  }, [s]);

  useEffect(() => {
    const onHash = () => {
      const r = window.location.hash.replace(/^#\/?/, "").split("?")[0] as Screen;
      if (SCREENS.includes(r)) setS((p) => (p.screen === r ? p : { ...p, screen: r }));
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const patch = useCallback((p: Partial<State>, opts?: { draft?: boolean }) =>
    setS((prev) => ({ ...prev, ...p, ...(opts?.draft ? { savedAt: new Date().toISOString() } : {}) })), []);
  const patchForm = useCallback((p: Partial<FormData>) =>
    setS((prev) => ({ ...prev, form: { ...prev.form, ...p }, savedAt: new Date().toISOString() })), []);
  const go = useCallback((screen: Screen) => {
    setS((prev) => ({ ...prev, screen }));
    history.pushState(null, "", `#/${screen}`);
    window.scrollTo({ top: 0 });
  }, []);
  const loadDemo = useCallback(() => setS((p) => ({ ...p, ...demoState, savedAt: new Date().toISOString() })), []);
  const reset = useCallback(() => { setS((p) => ({ ...initial, lang: p.lang })); history.pushState(null, "", "#/home"); }, []);

  const hasDraft = !!s.savedAt && !s.submittedAt;
  const draftExpiry = s.savedAt ? new Date(new Date(s.savedAt).getTime() + DRAFT_DAYS * 86_400_000) : null;
  const t = useCallback((k: Key, p?: Record<string, string | number>) => translate(s.lang, k, p), [s.lang]);
  const value = useMemo(() => ({ s, ready, t, patch, patchForm, go, loadDemo, reset, hasDraft, draftExpiry }),
    [s, ready, t, patch, patchForm, go, loadDemo, reset, hasDraft, draftExpiry]);
  return <C.Provider value={value}>{children}</C.Provider>;
}

export const fmtDate = (iso: string | Date, lang: Lang) =>
  new Date(iso).toLocaleDateString(lang === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
export const fmtTime = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleString(lang === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
