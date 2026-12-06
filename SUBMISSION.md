# Product Submission — Learnova

This page is the evaluator-facing index for the product-development assignment. Keep every heading visible in the final submitted document and replace pending items only after verifying them.

## 1. PRODUCT LINK — LATEST AUTH-ENABLED PREVIEW

**Learnova preview URL:** https://learnova-odoub7pr2-sankalpsingh2807-5651.vercel.app

This preview is deployed from the `feature/supabase-auth-cloud-sync` feature branch and includes Supabase email/password authentication and per-user cloud workspace sync. The production deployment remains unchanged while PR #10 is open. Verify this preview in a normal browser before final upload.

## 2. GITHUB REPOSITORY

**Repository:** https://github.com/sankalp019/Learnova

The repository contains the application source, setup instructions, feature inventory, design/technical overview, submission index and usability testing workbook.

## 3. USERS / TRAFFIC DASHBOARD

**Requirement:** Evaluator should be able to inspect current product traffic.

**Current status: ACTION REQUIRED — analytics dashboard setup has not been verified.**

The app's learner-facing Mastery view is not a website-traffic dashboard. Before submission:
1. Open the Learnova project in Vercel.
2. Enable/configure Vercel Web Analytics for the production project.
3. Deploy the analytics-enabled build if code instrumentation is required by the current Vercel setup.
4. Open the project's Analytics view and verify that visits/page views are being collected.
5. Add the verified Analytics dashboard URL here.

**Verified traffic dashboard URL:** PENDING — do not submit a guessed link.

## 4. DEMO ACCESS / TEST ACCOUNT

**Current access model:** Supabase email/password authentication. No shared demo credentials are provided.

Evaluator steps:
1. Open the preview link.
2. Create an account using an email address you can access.
3. Complete email confirmation if prompted, then sign in.
4. Add sample learning tasks and subjects.
5. Try the planner, focus sessions, practice and mastery views.

Workspace snapshots are synced per authenticated user. Supabase's built-in email sender has a low sending quota; configure custom SMTP before inviting a large group to create accounts.

## 5. ALL ROUTES / NAVIGATION

Learnova is a single-page app. The following are its in-app hash destinations:

| Section | URL destination |
|---|---|
| Landing page | `/` |
| Home | `/#today` |
| Learning | `/#learning` |
| Plan | `/#planner` |
| Library | `/#library` |
| Practice | `/#practice` |
| Mastery | `/#mastery` |

## 6. FEATURES DOCUMENTATION

See [Features.md](./Features.md) for the current feature inventory, route list, guest access instructions and known limitations.

## 7. DESIGN / TECHNICAL DOCUMENTATION

See [design.md](./design.md) for the product design principles, visual system, architecture, data model, planning logic and technical boundaries.

## 8. USABILITY TESTING EVIDENCE

**Status: PENDING REAL USER TESTING.**

Use [USABILITY-TESTING.md](./USABILITY-TESTING.md) as the two-round testing workbook. It contains the task script, observation tables, issue log, prioritisation and retest comparison. It is a blank template, not evidence that testing has already happened.

After testing, attach or link:
- Actual participant/session recordings (with consent) and anonymised notes.
- Completed issue log with severity, frequency and fix status.
- Commits linked to the issues fixed.
- Round 1 vs Round 2 task results.
- V2 release notes and final product decision.

Never invent participants, recordings, results or completed fixes.

## 9. RELEASE / DEPLOYMENT VERIFICATION

Before final upload, verify:
- [ ] Production link loads successfully in a normal browser.
- [ ] Production build corresponds to the intended GitHub commit.
- [ ] All navigation destinations work.
- [ ] Core features can be demonstrated from a clean browser profile.
- [ ] No secrets or private credentials are committed.
- [ ] Analytics dashboard is enabled and its real URL is included above.
- [ ] Demo access instructions are accurate.
- [ ] Usability evidence and issue-fix commits are attached after testing.
