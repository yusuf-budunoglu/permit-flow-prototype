"use client";
import { AppProvider, useApp } from "@/lib/store";
import { Shell } from "@/components/Shell";
import { Home } from "./Home";
import { Eligibility } from "./Eligibility";
import { Checklist } from "./Checklist";
import { FormFlow } from "./FormFlow";
import { Employer, EmployerView } from "./Employer";
import { Fees } from "./Fees";
import { Review } from "./Review";
import { Done } from "./Done";
import { Tracker } from "./Tracker";

function Router() {
  const { s, ready } = useApp();
  if (!ready) return null;
  return (
    <Shell>
      {s.screen === "home" && <Home />}
      {s.screen === "eligibility" && <Eligibility />}
      {s.screen === "checklist" && <Checklist />}
      {s.screen === "form" && <FormFlow />}
      {s.screen === "employer" && <Employer />}
      {s.screen === "employerView" && <EmployerView />}
      {s.screen === "fees" && <Fees />}
      {s.screen === "review" && <Review />}
      {s.screen === "done" && <Done />}
      {s.screen === "tracker" && <Tracker />}
    </Shell>
  );
}

export function App() {
  return <AppProvider><Router /></AppProvider>;
}
