# Marvin Care Navigator

Independent case-study prototype for guided mental health benefit discovery. The prototype is complete through M5.

[Open the private preview](https://marvin-care-navigator.daquonp7.chatgpt.site)

## Try the demo

Choose **Start with Marvin** for the default case. It follows a newly enrolled member interested in CBT whose fictional clinician-reviewed record calls for further review. Use **Demo controls** below the journey to try the shorter CBT, therapy, medication-access and unsure paths, the existing-therapist review case, or the urgent stop. Benefits discovery is an intent choice.

The **Analytics inspector** shows how many questions appear before a care interaction and the elapsed time to care options, first interaction and simulated pathway activation. Results are per scenario and stay in the current tab. Restart or change scenarios to clear raw events. Reload to clear the event log and scenario summaries.

## Run locally

Use Node.js 20.19+ on the 20.x line, or 22.12+.

```sh
npm ci
npm test
npm run build
```

Run `npm run dev` to edit locally or `npm run preview` to serve the production build in `dist/`. Open the URL Vite prints.

React and TypeScript render the static app. The question config and fictional cases live in `src/guide.ts`, pure flow transitions in `src/onboarding.ts`, care and handoff copy in `src/care.ts`, and the in-memory event reducer in `src/analytics.ts`.

## Release

GitHub is the canonical source. A Sites release builds `dist/` from the GitHub revision, pushes the identical Git commit to the bound Sites deployment remote, then publishes the static archive against that commit. `.openai/hosting.json` identifies the existing private Site. GitHub pushes and Sites releases are separate steps.

## Documentation

- [Product brief](docs/PRODUCT_BRIEF.md)
- [Final flow and measurements](docs/FLOW_SPEC.md#m5-final-flow-and-measurements)
- [Final test evidence](docs/TEST_PLAN.md#m5-final-evidence)
- [Production limitations](docs/PRODUCTION_LIMITATIONS.md)
- [Actual prompt diary](docs/PROMPT_DIARY.md)
- [Build plan](docs/BUILD_PLAN.md) · [Backlog](docs/BACKLOG.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Decision log](docs/DECISIONS.md)

This independent prototype uses fictional data and simulated handoffs. Please use sample information only.
