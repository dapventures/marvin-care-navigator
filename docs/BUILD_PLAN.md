# Build plan
Status: M0–M3.1 and the pre-M4 triage correction completed. M4 and M5 are pending. Estimates are hands-on planning allowances, not commitments.
| Milestone | Scope | Minutes | Exit gate |
|---|---|---:|---|
| M0 | Repository docs and scaffold | 5 | Specs committed; scaffold verified |
| M1 | Responsive shell and visual tokens | 10 | Mobile and keyboard review |
| M2 | Adaptive selectable flow | 15 | Branch/back/skip/reset tests |
| M3 | Fictional outcomes and safety override | 10 | Four scenario tests |
| M3.1 | [Corrected care discovery flow](M3_1_PROPOSAL.md) | TBD | Verify visible simulated screening, latest preference, learn-to-action paths, referral requirements and the urgent stop. |
| Pre-M4 triage correction | [Structured intake, assessment and service access](FLOW_SPEC.md#pre-m4-triage-correction) | TBD | Verify six fictional cases, result precedence, current vs new provider access, unknown status and simulated action types. |
| M4 | Local events, QA and refinement | 10 | Instrument the reviewed triage flow and verify the build and tests. |
| M5 | Demo packaging | 5 | README run steps, limitations, actual prompt log |
## Engineering collaboration
PM builds functional prototype and defines hypothesis, acceptance criteria and event schema. Eng lead reviews reuse, architecture, estimates and risk early. Engineers own production implementation, tests, flags and rollback. Clinical team approves real screening and escalation; design validates accessibility; PMM handles member messaging and employer distribution; analytics validates outcomes. Ship bounded experiments rapidly when prerequisites exist, distinguish shipping from outcome measurement. Production timelines are contingent on infrastructure and approvals.
