import type { Key } from "./i18n";

export type Situation = "employee" | "student" | "family" | "transfer";
export type Screen = "home" | "eligibility" | "checklist" | "form" | "employer" | "employerView" | "fees" | "review" | "done" | "tracker";
export type Net = "ok" | "loading" | "error";
export type AnnexStatus = "none" | "waiting" | "received";
export type PayStatus = "unpaid" | "processing" | "failed" | "paid";
export type CaseStage = "none" | "verifying" | "certificate" | "formal" | "material" | "appear" | "decision";

export const MIN_GROSS_PAY = 4806; // PLN, as stated on the MOS page (research.md section 5)
export const DRAFT_DAYS = 45;

export interface FileMeta { name: string; size: number }

export interface FormData {
  given: string; surname: string; dob: string; nationality: string; passportNo: string; passportExp: string;
  street: string; city: string; postal: string; phone: string; email: string;
  employer: string; position: string; university: string; programme: string; sponsor: string; relation: string;
  passportFile?: FileMeta; photoFile?: FileMeta;
}

export const emptyForm: FormData = {
  given: "", surname: "", dob: "", nationality: "", passportNo: "", passportExp: "",
  street: "", city: "", postal: "", phone: "", email: "",
  employer: "", position: "", university: "", programme: "", sponsor: "", relation: "",
};

export const demoForm: FormData = {
  given: "Olena", surname: "Marchenko", dob: "1994-03-12", nationality: "Ukraine", passportNo: "FA1234567", passportExp: "2031-05-30",
  street: "ul. Przykładowa 12/4", city: "Warszawa", postal: "00-950", phone: "+48 600 000 000", email: "olena@example.com",
  employer: "Nordlys Logistics Sp. z o.o.", position: "Operations coordinator", university: "Example University", programme: "Computer Science",
  sponsor: "Taras Marchenko", relation: "spouse",
  passportFile: { name: "paszport.pdf", size: 1_400_000 }, photoFile: { name: "zdjecie.jpg", size: 410_000 },
};

export interface ChecklistItem { id: string; label: Key; desc: Key }

const common = (feeState: Key): ChecklistItem[] => [
  { id: "account", label: "iAccount", desc: "iAccountD" },
  { id: "passport", label: "iPassport", desc: "iPassportD" },
  { id: "photo", label: "iPhoto", desc: "iPhotoD" },
  { id: "feeState", label: feeState, desc: "iFeeStateD" },
  { id: "feeCard", label: "iFeeCard", desc: "iFeeCardD" },
];

export function checklistFor(s: Situation): { now: ChecklistItem[]; later: ChecklistItem[] } {
  const orig = { id: "origPassport", label: "iOrigPassport", desc: "iOrigPassportD" } as ChecklistItem;
  const finger = { id: "finger", label: "iFinger", desc: "iFingerD" } as ChecklistItem;
  const transl = { id: "translation", label: "iTranslation", desc: "iTranslationD" } as ChecklistItem;
  const insur = { id: "insurance", label: "iInsurance", desc: "iInsuranceD" } as ChecklistItem;
  if (s === "student") {
    const now = common("iFeeState340"); now.splice(3, 0, { id: "annex5", label: "iAnnex5", desc: "iAnnex5D" });
    return { now, later: [orig, finger, insur, { id: "funds", label: "iFunds", desc: "iFundsD" }, { id: "tuition", label: "iTuition", desc: "iTuitionD" }, transl] };
  }
  if (s === "family") {
    return { now: common("iFeeState340"), later: [orig, finger, { id: "kinship", label: "iKinship", desc: "iKinshipD" }, { id: "sponsor", label: "iSponsor", desc: "iSponsorD" },
      { id: "income", label: "iIncome", desc: "iIncomeD" }, insur, { id: "housing", label: "iHousing", desc: "iHousingD" }, transl] };
  }
  const now = common("iFeeState440"); now.splice(3, 0, { id: "annex1", label: "iAnnex1", desc: "iAnnex1D" });
  return { now, later: [orig, finger, insur, transl] };
}

export function feesFor(s: Situation): { state: number; card: number } {
  return { state: s === "employee" ? 440 : 340, card: 100 };
}

export function needsAnnex(s: Situation | ""): boolean { return s === "employee" || s === "student"; }

/* ---------- validation ---------- */
export type Errors = Partial<Record<keyof FormData, Key>>;

export function daysBetween(fromIso: string, to: Date): number {
  const a = new Date(fromIso + "T00:00:00"); const b = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((a.getTime() - b.getTime()) / 86_400_000);
}

const validDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Fields shown on each form step. */
export function stepFields(step: number, s: Situation | ""): (keyof FormData)[] {
  if (step === 0) return ["given", "surname", "dob", "nationality", "passportNo", "passportExp"];
  if (step === 1) return ["street", "city", "postal", "phone", "email"];
  if (step === 2) return s === "student" ? ["university", "programme"] : s === "family" ? ["sponsor", "relation"] : ["employer", "position"];
  return ["passportFile", "photoFile"];
}

export function validateField(k: keyof FormData, f: FormData, staysUntil: string, now = new Date()): Key | null {
  const v = f[k];
  if (k === "passportFile" || k === "photoFile") return v ? null : "upMissing";
  const s = String(v ?? "").trim();
  if (!s) return "eRequired";
  switch (k) {
    case "dob": return !validDate(s) ? "eDate" : daysBetween(s, now) > 0 ? "eDobFuture" : null;
    case "passportExp": return !validDate(s) ? "eDate" : staysUntil && daysBetween(s, new Date(staysUntil + "T00:00:00")) < 0 ? "ePassportShort" : null;
    case "passportNo": return /^[A-Za-z0-9]{5,15}$/.test(s) ? null : "ePassportNo";
    case "postal": return /^\d{2}-\d{3}$/.test(s) ? null : "ePostal";
    case "email": return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? null : "eEmail";
    case "phone": return /^\+\d[\d\s]{7,16}$/.test(s) ? null : "ePhone";
    default: return null;
  }
}

export function validateStep(step: number, f: FormData, s: Situation | "", staysUntil: string): Errors {
  const out: Errors = {};
  for (const k of stepFields(step, s)) { const e = validateField(k, f, staysUntil); if (e) out[k] = e; }
  return out;
}

export function countFormErrors(f: FormData, s: Situation | "", staysUntil: string): number {
  return [0, 1, 2].reduce((n, st) => n + Object.keys(validateStep(st, f, s, staysUntil)).length, 0);
}

/* ---------- file validation ---------- */
export const NAME_OK = /^[A-Za-z0-9._-]+$/;

export interface FileCheck { key: Key; params?: Record<string, string | number> }

export async function checkFile(slot: "passport" | "photo", file: File): Promise<FileCheck | null> {
  const isPdf = slot === "passport";
  const typeOk = isPdf ? file.type === "application/pdf" || /\.pdf$/i.test(file.name) : /^image\/jpeg$/.test(file.type) || /\.jpe?g$/i.test(file.name);
  if (!typeOk) return { key: "eType", params: { type: isPdf ? "PDF" : "JPG" } };
  const maxMb = isPdf ? 10 : 2.5;
  if (file.size > maxMb * 1024 * 1024) return { key: "eSize", params: { size: (file.size / 1048576).toFixed(1), max: maxMb } };
  if (!NAME_OK.test(file.name)) return { key: "eName", params: { example: isPdf ? "paszport.pdf" : "zdjecie.jpg" } };
  if (!isPdf) {
    const dim = await new Promise<{ w: number; h: number } | null>((resolve) => {
      const url = URL.createObjectURL(file); const img = new Image();
      img.onload = () => { resolve({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url); };
      img.onerror = () => { resolve(null); URL.revokeObjectURL(url); };
      img.src = url;
    });
    if (!dim) return { key: "eRead" };
    if (dim.w < 684 || dim.h < 883) return { key: "ePhotoDim", params: dim };
  }
  return null;
}
