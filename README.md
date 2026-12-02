# Permit Flow

A clickable concept for the Polish **temporary residence and work permit** ("single permit") filed through MOS, the electronic portal that became the only way to apply on 27 April 2026.

The official process works, but it is hard to follow: the employer has to sign an annex you cannot see, the deadline is the last day of your legal stay, upload rules are strict, the form is Polish only, and after you send it the portal goes quiet. Permit Flow is a redesign of that journey around one rule: **always show what is blocking you, who owns it, and the date that matters.**

**Live prototype:** https://yusuf-budunoglu.github.io/permit-flow-prototype/

> Unofficial concept. Not affiliated with the Polish government. It files nothing and nothing you type leaves your device.

## What it covers

| Step | What changes compared with today |
|---|---|
| Right door first | Three questions before any personal data: are you in Poland, what is your situation, when does your stay end. Paper-only cases are sent to the right place. |
| Personal checklist | One list for your situation, split into "needed now" and "may be asked later". |
| Form with upload checks | Every file is validated on selection (one document per file, no Polish characters in names, size and format) with a plain fix. English help next to each Polish field label. Autosave with the draft expiry date. |
| Employer hand-off | The employer annex becomes a visible step: not requested, waiting, received, with a message the applicant can forward. Marked on screen as a concept. |
| Fees | State fee and card fee shown separately, with what each is for and where its proof goes, including a failed-payment state. |
| Review and send | Everything on one page with edit links. |
| Case tracker | Stages from sent to decision. A summons is split into formal gaps (deadline, the application may be left unconsidered) and material gaps (proof of facts), each with its consequence and a checklist to respond. |

English and Polish throughout. Mobile first, labels on every field, visible focus, AA contrast, 44 px tap targets.

## Screens

| | | |
|---|---|---|
| ![Home](docs/screenshots/01-home-desktop.png) | ![Eligibility](docs/screenshots/02-eligibility-mobile.png) | ![Checklist](docs/screenshots/03-checklist-mobile.png) |
| ![Upload checks](docs/screenshots/04-form-upload-mobile.png) | ![Employer hand-off](docs/screenshots/05-employer-handoff-mobile.png) | ![Failed payment](docs/screenshots/06-fees-failed-desktop.png) |
| ![Review](docs/screenshots/07-review-desktop.png) | ![Tracker, formal gaps](docs/screenshots/09-tracker-formal-mobile.png) | ![Tracker in Polish](docs/screenshots/10-tracker-polish-desktop.png) |

The purple **Open reviewer states** button switches any state on the spot (employer waiting, payment failed, network error, each case stage), so a reviewer can see edge cases without filling the form. Deep links work too, for example `#/tracker?demo&stage=formal&lang=pl`.

## Research behind it

- [docs/research.md](docs/research.md): the real process, with a source for every fact (UdSC, MOS, voivodeship offices).
- [docs/pain-points.md](docs/pain-points.md): ten pain points as hypotheses, each tied to evidence, and the design principles that follow from them.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export in out/
python scripts/shots.py   # re-render docs/screenshots from a served build
```

Next.js 15, React 19, Tailwind CSS 4, TypeScript. No backend; state lives in localStorage.

## Limits

- The pain points are hypotheses from official sources; they still need testing with applicants, employers and office staff.
- Employer status and answering a summons inside the portal do not exist in MOS today. The prototype labels both as concepts.
- Fees and rules are as published on 2 December 2026 and can change. This is not legal advice.

**How I used AI:** developed with AI coding agents (Claude Code) under my review; research facts were checked against the linked sources.

MIT License, Yusuf Budunoglu.
