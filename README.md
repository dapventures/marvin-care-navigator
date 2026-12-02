# Marvin Care Navigator

Independent interview case study prototype exploring adaptive, companion-led mental health care discovery for healthcare professionals.

**Status:** M0–M2 implemented. The private demo covers fictional scenario selection, a required safety gate and adaptive onboarding. M3 will add the simulated care outcomes.

## Product direction
Help members discover appropriate support through selectable responses, conditional branching and clear next steps. AI assists development, not runtime clinical decisions.

The broader strategy covers benefit discovery, personalized activation and early value/adaptive engagement. The demo focuses on one post-enrollment care discovery flow.

## Documentation
- [Product brief](docs/PRODUCT_BRIEF.md)
- [Build plan](docs/BUILD_PLAN.md)
- [Backlog](docs/BACKLOG.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Flow specification](docs/FLOW_SPEC.md)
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

Use the URL printed by Vite. `dev` serves the editable app, `test` runs the onboarding state tests, `build` type-checks and writes `dist/`, and `preview` serves that production build.

## Technical approach

React and TypeScript render the shell. Vite builds static assets. Question copy and choices live in `src/guide.ts`. Pure transitions in `src/onboarding.ts` manage the in-memory path, including back, edits, skip and reset. Guided entry adapts to the selected intent. Sample exploration goes from the safety gate to the end of the M2 preview. The urgent fixture stops at the gate on either path. M3 adds the care options and mock handoffs. Local event logging is scoped to M4.

## ChatGPT Sites

[Open the private Sites preview](https://marvin-care-navigator.daquonp7.chatgpt.site).

GitHub is the canonical checkout for code and documentation. The current Sites workflow provisions a separate Git deployment remote. Build `dist/` from the GitHub checkout, push the identical Git commit to the Sites source remote with a fresh Sites credential, and publish that commit and its static build through Sites. The tracked `.openai/hosting.json` associates the checkout with the Site. This manual deployment uses one implementation and one commit history. Subsequent GitHub pushes require a separate Sites release.

## Limitations
Not affiliated with or endorsed by Marvin. Not a clinical assessment or treatment tool. All examples are fictional. Do not enter real health or personal information. Production deployment requires clinical, privacy, security and accessibility review. No confidential assignment data is included.
