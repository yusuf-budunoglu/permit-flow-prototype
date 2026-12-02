# Pain points and design principles

Every pain point is a **hypothesis to validate** with real applicants, employers and office staff. They are grounded in the sourced facts in [research.md](research.md); the next step is to test them in short sessions with applicants, HR staff and voivodeship office staff.

## Hypotheses

1. **Nobody explains whether MOS is the right door.** Some cases are still on paper (intra-company transfer, family abroad) and filing from abroad is inadmissible. People may start the form and only then find out. *Evidence: roll-out info lists paper exceptions.* -> Ask three eligibility questions first and say clearly where the user must go instead.
2. **The employer dependency is invisible.** The application can be filed only after the employer completes annex no. 1, but the applicant only enters an e-mail address. They may not know if the employer received it, signed it, or what is being asked. *Evidence: MOS Q&A and UdSC advice not to leave it to the last day.* -> A dedicated hand-off step with a status (not sent, waiting, received) and a plain-language message the applicant can forward.
3. **The deadline is the last day of legal stay, and the critical path is not obvious.** Account, employer annex, fee, uploads all have to fit before it. *Evidence: UdSC advises not to wait.* -> Show the deadline as a countdown in the whole flow and order tasks by what is blocking.
4. **The document list depends on the situation and is spread over several pages.** Student, employee and family cases differ (annex 5 vs annex 1, funds, kinship). *Evidence: three different service pages.* -> One checklist personalised by situation, with "needed now" vs "may be asked later".
5. **Upload rules are strict and easy to break.** One passport file, one document per file, no Polish characters in file names, size limits, photo size. *Evidence: Lubuski UW list of common errors; UdSC limits.* -> Validate each file on selection, in plain words, and show how to fix it.
6. **The form is in Polish only.** Applicants must fill it in Polish and match passport spelling. *Evidence: UdSC FAQ 18.* -> Keep helper text and examples in the user's language next to each Polish field label, and show passport-style examples.
7. **Drafts expire and are hard to share.** Draft is kept for 45 days from the last change and cannot be e-mailed to oneself or a helper. *Evidence: UdSC FAQ 20, 22.* -> Autosave, show "saved" and the expiry date, and make "continue where I stopped" the first thing on return.
8. **Fees: two payments, two proofs, easy to confuse.** State fee (340/440) and card fee (100) are separate attachments; an unpaid fee leads to a summons and possible return of the application. *Evidence: MOS pages; Lubuski example of separate files.* -> A fee step that shows both amounts, what each is for, and where the proof goes.
9. **After sending, MOS goes quiet.** It does not notify about status or missing documents, and does not allow messages. People may not know a summons exists until the deadline is close. *Evidence: UdSC FAQ 42, 43, 46.* -> A tracker with a clear "needs your action" notice, deadline and consequences, and a recommended way to answer.
10. **Missing-document summons mixes two different things.** Formal gaps (deadline, application may be left unconsidered) and material gaps (proof of facts, originals, sworn translations). *Evidence: Mazowiecki UW page.* -> Separate them visually, say the consequence of each, and list exactly what to bring or send.

## Design principles

1. **Say what is blocking you.** Always show the next action, who owns it (you, employer, office) and the date that matters.
2. **Right door first.** Check eligibility before asking for personal data.
3. **One checklist, personalised.** Only what applies to this person, split into "now" and "maybe later".
4. **Prevent errors where they happen.** Validate on blur and on file selection, in plain words, with an example of a correct answer.
5. **Never lose work.** Autosave, visible save state, clear expiry.
6. **Make waiting a state, not a mystery.** Every waiting step has a status, an owner and an expected next event.
7. **Be honest about what is concept.** Where the prototype proposes something that MOS does not do today (employer status, answering a summons), it says so on screen.
8. **Language is not a barrier.** English and Polish side by side where the official form is Polish only.
9. **Calm, accessible, mobile-first.** Labels on every field, visible focus, contrast that passes AA, tap targets of 44 px, no information by colour alone.
