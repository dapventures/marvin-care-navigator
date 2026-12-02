# Build plan
The prototype is frozen. This table records the original milestones and planning allowances.
| Milestone | Scope | Minutes | Exit gate |
|---|---|---:|---|
| M0 | Repository docs and scaffold | 5 | Specs committed; scaffold verified |
| M1 | Responsive shell and visual tokens | 10 | Mobile and keyboard review |
| M2 | Adaptive selectable flow | 15 | Branch/back/skip/reset tests |
| M3 | Fictional outcomes and safety override | 10 | Four scenario tests |
| M3.1 | [Corrected care discovery flow](M3_1_PROPOSAL.md) | TBD | Verify visible simulated screening, latest preference, learn-to-action paths, referral requirements and the urgent stop. |
| Pre-M4 triage correction | Structured intake, assessment and service access | TBD | Verify six fictional cases, result precedence, current vs new provider access, unknown status and simulated action types. |
| Final flow corrections | Freeze the reviewed triage flow | TBD | Verify the newly enrolled and existing-therapist cases, re-review, informed choice, and support multi-select. |
| M4 | Local analytics inspector and QA | 10 | Verify accepted transitions, action categories, reset, isolation, and build. |
| M5 | Final targeted changes and demo packaging | 5 | [Current flow](FLOW_SPEC.md), final tests, README, [production limitations](PRODUCTION_LIMITATIONS.md), and prompt diary. |
| Prototype freeze | Member-led CBT escalation and release | — | [Freeze checks](TEST_PLAN.md#prototype-freeze-checks), current spec, README and decision log. |

## Engineering collaboration
PM builds functional prototype and defines hypothesis, acceptance criteria and event schema. Eng lead reviews reuse, architecture, estimates and risk early. Engineers own production implementation, tests, flags and rollback. An authorized clinical services representative reviews existing screening and escalation protocols; shared design reviews key usability and accessibility decisions; growth/marketing coordinates employer communications. PM owns self-service analytics, experiment analysis and acceptance testing. Engineering owns instrumentation, automated tests and release quality. No dedicated analyst, QA, compliance or employer-success allocation is assumed. Ship bounded experiments rapidly when prerequisites exist, distinguish shipping from outcome measurement. Production timelines are contingent on infrastructure and approvals.


## Proposed production pilot (not implemented)
Target four weeks for a bounded pilot, contingent on existing infrastructure, clinical approval and partner availability; six weeks is a contingency, not a commitment. One primary engineer with fractional engineering support; shared stakeholders participate at decision points. PM-led functional prototyping reduces ambiguity, not engineering accountability. Start with employer outreach, an optional guided-discovery entry and one CBT check-in; do not replace the entire menu or scale medication demand prematurely. See [growth measurement and rollout](GROWTH_MEASUREMENT.md).
