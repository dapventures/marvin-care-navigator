# Marvin Care Navigator

Independent case-study prototype for guided mental health benefit discovery. The prototype is complete through M5.

[Open the private preview](https://marvin-care-navigator.daquonp7.chatgpt.site)

## Try the demo

On desktop the demo is framed as an iPhone, with presenter panels beside it. On mobile it fills the screen, with **Presenter tools** opening separately from the member journey.

Choose **Compare support options** to see all three pathways immediately, or **Start with Marvin** to try guided discovery. In the default case, the member starts with CBT, sees the care information, then starts and submits a sample assessment. Checking simulated review reveals the fictional psychiatric-review finding. Use **Demo controls** to try the unresolved review, therapist continuity, medication referral and other scenarios.

The **Analytics inspector** shows how many questions appear before a care interaction and the elapsed time to first useful care information, first interaction, assessment submission and simulated pathway activation. It also separates save and exit, explicit deferral, resume, restart and simulated activation. Fictional accounts and their event logs stay in the current tab and clear on reload.

Use **Close care discovery** to save confirmed progress and return to member home. **Continue where I left off** resumes that step. **Start fresh** clears the navigation draft and keeps submitted sample assessments or findings for the current tab. Demo controls include existing account, returning member and established care scenarios.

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
- [Account lifecycle and medication access](docs/FLOW_SPEC.md#account-lifecycle-and-medication-access)
- [Screen-by-screen test evidence](docs/TEST_PLAN.md#screen-by-screen-viewport-audit)
- [Production limitations](docs/PRODUCTION_LIMITATIONS.md)
- [Actual prompt diary](docs/PROMPT_DIARY.md)
- [Build plan](docs/BUILD_PLAN.md) · [Backlog](docs/BACKLOG.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Decision log](docs/DECISIONS.md)

This independent prototype uses fictional data and simulated handoffs. Please use sample information only.
