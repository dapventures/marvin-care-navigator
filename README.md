# Marvin Care Navigator

Independent case-study prototype for guided mental health benefit discovery. The prototype is complete through M5.

[Open the private preview](https://marvin-care-navigator.daquonp7.chatgpt.site)

## Try the demo

On desktop the demo is framed as an iPhone, with presenter panels beside it. On mobile it fills the screen, with **Presenter tools** opening separately from the member journey.

Choose **Compare support options** to see all three pathways immediately, or **Start with Marvin** to try guided discovery. In the default case, the member starts with CBT, sees the care information, then starts and submits a sample assessment. Checking simulated review reveals the fictional psychiatric-review finding. Use **Demo controls** to try the unresolved review, therapist continuity, medication referral and other scenarios.

The **Analytics inspector** shows how many questions appear before a care interaction and the elapsed time to first useful care information, first interaction, assessment submission and simulated pathway activation. Results are per scenario and stay in the current tab. Restart or change scenarios to clear raw events. Reload to clear the event log and scenario summaries.

## Run locally

Use Node.js 20.19+ on the 20.x line, or 22.12+.

```sh
npm ci
npm test
npm run build
```

Run `npm run dev` to edit locally or `npm run preview` to serve the production build in `dist/`. Open the URL Vite prints.

React and TypeScript render the static app. Question config lives in `src/guide.ts`, fictional cases in `src/fixtures.ts`, and pure flow transitions in `src/onboarding.ts`. Care options and handoff copy live in `src/care.ts`. The in-memory reducer in `src/analytics.ts` passes simulated review responses to the flow engine and records events.

## Release

GitHub is the canonical source. A Sites release builds `dist/` from the GitHub revision, pushes the identical Git commit to the bound Sites deployment remote, then publishes the static archive against that commit. `.openai/hosting.json` identifies the existing private Site. GitHub pushes and Sites releases are separate steps.

## Documentation

- [Product brief](docs/PRODUCT_BRIEF.md)
- [Final flow and measurements](docs/FLOW_SPEC.md#post-enrollment-decision-architecture)
- [Mobile shell test evidence](docs/TEST_PLAN.md#mobile-shell-visual-and-functional-checks)
- [Production limitations](docs/PRODUCTION_LIMITATIONS.md)
- [Actual prompt diary](docs/PROMPT_DIARY.md)
- [Build plan](docs/BUILD_PLAN.md) · [Backlog](docs/BACKLOG.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Decision log](docs/DECISIONS.md)

This independent prototype uses fictional data and simulated handoffs. Please use sample information only.
