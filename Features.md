# Learnova Features

> Verified feature inventory for the current `main` branch. This document distinguishes working functionality from planned or unavailable functionality.

## Product overview

Learnova is an adaptive learning and mastery workspace. It helps learners organise subjects and topics, plan work against available time, focus, practise recall and review progress.

## Available features

| Area | Feature | Current status | Notes |
|---|---|---|---|
| Entry | Public landing page | Available | Enter the guest workspace from the landing page. |
| Workspace | Responsive navigation | Available | Desktop sidebar and mobile navigation. |
| Home | Daily learning overview | Available | Daily focus goal, completed blocks and next learning action. |
| Learning | Focus sessions | Available | Create, start, pause, resume, reset and complete sessions. |
| Learning | Session queue and subtasks | Available | Organise work into session steps. |
| Learning | Study history | Available | 30-day history, activity, streak and subject summaries. |
| Planning | Workload capture | Available | Add learning, assignment, practice and revision tasks. |
| Planning | Task metadata | Available | Due date, estimated effort, remaining effort, importance and energy demand. |
| Planning | Daily plan generation | Available | Deterministic prioritisation with capacity limits, breaks and unscheduled-work visibility. |
| Planning | Manual recovery plan | Available | Re-plan using remaining task effort when the learner initiates recovery. |
| Library | Subject and topic library | Available | Create and organise learning subjects and topics. |
| Library | Starter subject structures | Available | Curated starting outlines. |
| Library | JSON import/export | Available | Covers subject library, topics and recall cards; not a full workspace backup. |
| Practice | Active recall prompts | Available | Create prompts, reveal answers and self-rate recall. |
| Practice | Spaced review | Available | Review intervals adapt to self-ratings (1/2/4/7/14 days). |
| Mastery | Topic recall evidence | Available | Self-reported recall confidence is shown separately from time spent. |

## Navigation and routes

Learnova is currently a single-page React application. These are in-app hash navigation destinations, not separate server-rendered pages.

| Visible section | Hash destination | Purpose |
|---|---|---|
| Landing page | `/` | Product introduction and workspace entry |
| Home | `#today` | Daily overview and next action |
| Learning | `#learning` | Focus sessions and session queue |
| Plan | `#planner` | Workload and daily planning |
| Library | `#library` | Subjects and topics |
| Practice | `#practice` | Active recall and spaced review |
| Mastery | `#mastery` | Learning progress and recall evidence |

## Access and demo account

- **Access mode:** Guest-first; no sign-in is required.
- **Demo account:** Not applicable. There are no username/password demo credentials because authentication has not been implemented.
- **Persistence:** Learning data is stored in the current browser/device using local storage.
- **Evaluator instructions:** Open the live product, enter the workspace, and create sample subjects, tasks and sessions. Use a fresh browser profile if you want a clean demonstration.
- **Privacy note:** Do not enter sensitive personal or academic information into this MVP.

## Known limitations — do not present these as implemented

- User registration, login and cloud synchronisation are not implemented.
- Data does not sync across browsers or devices.
- Multi-day workload balancing is not implemented; planning is daily.
- Missed-session detection and automatic reflow are not implemented.
- Full-workspace backup/restore is not implemented.
- Recall confidence is self-reported; it is not an objective mastery assessment.
- Automatic calendar integrations and notifications are not implemented.
- A product-owner traffic analytics dashboard is not yet verified as configured.
- Browser-level end-to-end QA and user research results must be added after the usability-testing rounds.

## Verification

Run the following from the repository root:

```bash
npm install
npm test
npm run lint
npm run build
```

Passing automated checks does not replace real-user usability testing.
