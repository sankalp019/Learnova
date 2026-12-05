# Learnova — Usability Testing Workbook

> Status: preparation only. No participant testing has been claimed or recorded in this file. Complete this workbook with real observations before submitting usability evidence.

## Purpose

Observe people using the deployed Learnova MVP, identify usability problems, fix the highest-impact issues, and repeat the same core tasks in a second round.

## Test setup

- Product: https://learnova-workspace.vercel.app
- Test environment: record browser, device, viewport, and whether the participant used a fresh browser profile.
- Participants: recruit real users who have not built the product. Ask permission before recording or quoting them.
- Moderator: explain that you are testing the product, not the participant. Do not guide them unless they are blocked; record any help given.
- Privacy: do not collect passwords or unnecessary personal information. Use sample study data only.

## Core tasks

Ask each participant to attempt these tasks without step-by-step instructions:

1. Enter the workspace from the landing page.
2. Add a subject or learning topic to the library.
3. Create a learning task or plan a study session.
4. Start a focus session, pause it, and resume it.
5. Mark a session or subtask complete.
6. Find the Practice and Mastery sections and explain what each one is for.
7. Find where their study data is stored or whether it syncs across devices.

If a task is not supported or the participant cannot find it, record that as an observation rather than pretending it worked.

## Round 1 — baseline

Record one row per observed issue. Capture the participant's words where useful, but do not interpret a guess as a fact.

| Participant ID | Task | Outcome (success / partial / fail) | Time (optional) | Where they hesitated or got stuck | Verbatim comment / observation |
|---|---|---|---|---|---|
| P1 | | | | | |
| P2 | | | | | |
| P3 | | | | | |

### Round 1 issue log

Use one issue per row. Severity guide: Critical = blocks core use or risks data loss; High = major task failure; Medium = confusing/friction but workaround exists; Low = cosmetic/minor.

| Issue ID | Evidence / observed behaviour | Task affected | Severity | Frequency | Proposed fix | Status / commit |
|---|---|---|---|---|---|---|
| U-01 | | | | | | |
| U-02 | | | | | | |
| U-03 | | | | | | |

## Prioritisation and fixes

Prioritise issues that block core tasks, affect multiple participants, or cause data loss/misleading feedback. Do not mark an issue fixed until the change is committed and the relevant flow has been checked.

| Issue ID | Decision (fix / defer) | Reason | Change made | Commit / PR | Verification |
|---|---|---|---|---|---|
| U-01 | | | | | |
| U-02 | | | | | |

## Round 2 — retest

Retest the same core tasks after the fixes. Use the same tasks and record whether the original issue still occurs.

| Participant ID | Task | Outcome (success / partial / fail) | Original issue retested | Resolved? | New issue / notes |
|---|---|---|---|---|---|
| P1 | | | | | |
| P2 | | | | | |
| P3 | | | | | |

## Round comparison

| Measure | Round 1 | Round 2 |
|---|---:|---:|
| Participants observed | | |
| Core task attempts | | |
| Successful task attempts | | |
| Partial task attempts | | |
| Failed task attempts | | |
| High / critical issues open | | |

## Evidence to attach

- [ ] Actual participant notes for Round 1 (anonymised).
- [ ] Actual participant notes for Round 2 (anonymised).
- [ ] Recordings or screenshots, only with participant consent.
- [ ] Issue log with severity and frequency.
- [ ] GitHub commits or PRs for fixes.
- [ ] Round 1 vs Round 2 comparison.
- [ ] Short release note describing what changed and what remains unresolved.

## Final reflection

**Most important issue found:**

_To be completed from observed evidence._

**What changed after Round 1:**

_To be completed from actual commits._

**What improved or did not improve in Round 2:**

_To be completed from retest results._

**Known limitations still present:**

_To be completed honestly._
