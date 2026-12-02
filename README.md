# Marvin Care Navigator

A frozen, independent product case-study prototype for mental health benefit discovery. It explores how a healthcare worker could choose a useful next step between self-guided CBT, 1:1 therapy and medication management.

[Open the private Site](https://marvin-care-navigator.daquonp7.chatgpt.site) · [Run locally](#run-locally)

## The problem

A member can know they want to start with a self-guided tool and still need another kind of support. Entering the product, browsing options or going quiet tells us little about why. The case study asks how discovery could surface that need while keeping self-guided access easy and putting clinical decisions with clinicians.

The prototype gives members a low-friction comparison, a short guided path and a way to continue later. The product hypothesis is that clearer choices and appropriate referrals can improve completed initial clinical visits per 1,000 eligible members (rolling 90 days), while protecting self-guided value and member choice. Clinical appropriateness is a separately evaluated guardrail, not a qualifier in the event-count metric. The demo does not measure that outcome. [Product brief](docs/PRODUCT_BRIEF.md)

## Walk through the demo

[Presenter walkthrough and talking points](docs/DEMO_WALKTHROUGH.md) · [Growth measurement and rollout](docs/GROWTH_MEASUREMENT.md)


| Scenario | How to try it |
|---|---|
| **Primary case** | Choose **Start with Marvin**, confirm **Try tools on my own**, then continue to CBT. Choose **Explore more support** and **I need more support than self-guided tools alone**. Complete and submit the fictional assessment, check simulated review and open the psychiatric-review request. |
| **Ordinary CBT** | In the same case, choose **Preview a CBT resource** from the CBT overview to open the simulated resource directly. |
| **Therapy or medication access** | Use **Demo controls** to select the 1:1 therapy, existing Marvin therapist or outside therapist and prescriber scenario. The handoffs use the confirmed provider relationships and applicable referral route. |
| **Interrupted or unresolved** | Try the returning-member or pending-review scenario. Close to save, resume on member home or choose **Start fresh** to clear navigation while keeping a submitted finding or pending assessment in the tab. |
| **Urgent support** | The urgent scenario demonstrates a safety override before ordinary care routing. |

On desktop the iPhone frame sits beside the presenter controls. On mobile the app fills the screen and **Presenter tools** opens separately. The **Analytics inspector** shows local timing, care interactions and simulated handoffs. None of these counts represent real care or revenue. The final documented freeze audit reports 36 passing regression tests, a passing build and 420 viewport measurements across 70 screen variants.

## Run locally

Use Node.js 20.19+ on the 20.x line, or 22.12+.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Run `npm test` for regression tests, `npm run build` for the static output, or `npm run preview` to serve that build.

## Technical architecture

| Area | Implementation |
|---|---|
| Mobile UI | React and TypeScript in [main.tsx](src/main.tsx), [MobileShell.tsx](src/MobileShell.tsx) and [styles.css](src/styles.css). |
| Discovery | [guide.ts](src/guide.ts) defines the questions. [onboarding.ts](src/onboarding.ts) handles pure state transitions. [care.ts](src/care.ts) defines education and handoffs. |
| Fictional state | [account.ts](src/account.ts) manages lifecycle. [fixtures.ts](src/fixtures.ts) defines sample accounts and simulated reviewer responses. Responses are separate from routing and become available only through the assessment flow. |
| Measurement | [analytics.ts](src/analytics.ts) records tab-local events. The inspector separates browsing, readiness, lifecycle and simulated activation. |
| Hosting | GitHub is canonical. The bound private ChatGPT Site publishes the static build of the same Git revision. |

## Limits and evidence

This prototype uses fictional records, in-memory progress and simulated clinical findings. It has no authentication, backend, real appointments, notifications, clinical evaluation or eligibility determination. A live rollout would require validated assessment, safeguards for clinical data, verified benefits and operational approval. [Production limitations](docs/PRODUCTION_LIMITATIONS.md)

- [Current flow](docs/FLOW_SPEC.md) and [design spec](docs/DESIGN_SYSTEM.md)
- [Regression and mobile viewport results](docs/TEST_PLAN.md)
- [Decision log](docs/DECISIONS.md) and [actual prompt diary](docs/PROMPT_DIARY.md)

Feature development is frozen at this release.
