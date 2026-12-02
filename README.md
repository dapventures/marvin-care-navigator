# Marvin Care Navigator

Independent interview case study prototype exploring adaptive, companion-led mental health care discovery for healthcare professionals.

**Status:** The prototype uses progressive profiling and includes the M4 local analytics inspector. The private prototype includes the corrected fictional cases and a local analytics inspector.

## Product direction
Help members discover appropriate support through selectable responses, conditional branching and clear next steps. AI assists development, not runtime clinical decisions.

The broader strategy covers benefit discovery, personalized activation and early value/adaptive engagement. The demo focuses on one post-enrollment care discovery flow.

## Documentation
- [Product brief](docs/PRODUCT_BRIEF.md)
- [Build plan](docs/BUILD_PLAN.md)
- [Backlog](docs/BACKLOG.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Flow specification](docs/FLOW_SPEC.md)
- [M3.1 care discovery specification](docs/M3_1_PROPOSAL.md)
- [Decision log](docs/DECISIONS.md)
- [Prompt diary](docs/PROMPT_DIARY.md)
- [Prompt library](docs/PROMPT_LIBRARY.md)
- [Test plan](docs/TEST_PLAN.md)
- [Coding agent instructions](AGENTS.md)

## Running the prototype

Requires Node.js 20.19+ on the 20.x line, or 22.12+.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

Use the URL printed by Vite. `dev` serves the editable app, `test` runs flow and local analytics tests, `build` type-checks and writes `dist/`, and `preview` serves that production build.

## Technical approach

React and TypeScript render a Vite static app. Question and fixture config live in `src/guide.ts`, the pure transitions in `src/onboarding.ts`, and pathway explanations and handoffs in `src/care.ts`. The default case is a newly enrolled member who has tried CBT. A fixed fictional record calls for possible psychiatric assessment. Material changes are flagged for re-review. Existing provider relationships shape fulfillment for the selected pathway. Short guided paths collect only intent and the context needed for immediate access. The reviewed cases retain a deeper intake.

Open **Demo controls** below the member page to switch cases. Open **Analytics inspector** beside it to inspect the current run. `src/analytics.ts` records accepted transitions and simulated actions in memory. A restart or scenario change clears raw events, and the latest question count and first-action timing stay available by scenario. Reload clears both. The inspector separates education, self-guided activation, therapy access, existing care continuity, clinical review, referral inquiries and simulated scheduling. Actual revenue stays at zero.

## ChatGPT Sites

[Open the private Sites preview](https://marvin-care-navigator.daquonp7.chatgpt.site).

GitHub is the canonical checkout for code and documentation. The current Sites workflow provisions a separate Git deployment remote. Build `dist/` from the GitHub checkout, push the identical Git commit to the Sites source remote with a fresh Sites credential, and publish that commit and its static build through Sites. The tracked `.openai/hosting.json` associates the checkout with the Site. This manual deployment uses one implementation and one commit history. Subsequent GitHub pushes require a separate Sites release.

## Limitations
Not affiliated with or endorsed by Marvin. Not a clinical assessment or treatment tool. All examples are fictional. Do not enter real health or personal information. Production deployment requires clinical, privacy, security and accessibility review. No confidential assignment data is included.
