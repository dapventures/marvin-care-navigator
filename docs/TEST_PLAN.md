# Test plan
Status: M3 outcome, onboarding and safety checks passed. Reset passed for in-memory state. Local-event verification in T08 and T11 is pending M4.
| Test | Acceptance |
|---|---|
| T01 | Fictional CBT path shows self-guided support and alternatives |
| T02 | Therapy path shows human care and mock booking |
| T03 | Clinical review fixture shows clinician review, no medication advice |
| T04 | Urgent fixture overrides normal outcome; 988/911 resources visible |
| T05 | Back/edit removes incompatible downstream answers |
| T06 | Optional skip works; required safety gate cannot be skipped |
| T07 | Direct exploration preserves safety gate |
| T08 | Reset clears state and events |
| T09 | 320–430px mobile layouts and desktop show no horizontal overflow |
| T10 | Keyboard navigation, focus visibility, labels, contrast and reduced motion |
| T11 | Event log matches actual transitions, no external transmission |
| T12 | Build succeeds and README commands verified |
Record test method, result, date and commit. Use automated pure-state tests and browser checks where available. No clinical validity claims; real release requires independent clinical/privacy/security review.

## M0–M1 evidence

Recorded 2026-12-01 in the M0–M1 implementation commit.

| Test | Method and result |
|---|---|
| T09 | Checked the production preview in the Codex browser at 320, 375, 430 and 1280 CSS pixels. Document scroll width matched viewport width. Mobile controls measured 50 CSS pixels high. |
| T10 | Used Tab, Enter and Space to open both previews and return. Verified heading focus after each transition, a visible button outline and accessible button names. Computed representative text contrast at 7.09:1 or higher and the focus outline at 9.44:1 on white. Reviewed styles for reduced-motion compatibility. The shell has no animation or transitions. |
| T12 | Ran a clean `npm ci`, `npm run build`, `npm run dev` and `npm run preview`. TypeScript checks and the Vite build passed. The browser rendered the production output. |

## M2 evidence

Recorded 2026-12-01 in the M2 implementation commit.

| Test | Method and result |
|---|---|
| Branching | `npm test` covered work stress, sleep and recovery, benefits, professional support, and the shorter unsure path. Browser walkthroughs confirmed the five paths, adaptive copy and progress. |
| T04, T06, T07 | State tests exercised both entries, the required gate, forbidden skips and the urgent fixture. In the browser, direct exploration went through the gate. Jordan’s story showed U.S. 988 and 911 with only Back and Start over available. [988 Lifeline](https://988lifeline.org/terms-of-service/) |
| T05 | State and browser checks confirmed Back restores prior choices and changing intent discards context and preference. Skipping after answering clears the previous context and dependent preference. |
| T08 | State tests verified repeatability after reset. Browser Start over returned to welcome and cleared the prior scenario selection. |
| T09 | Checked the preference screen at 320, 375, 430 and 1280 CSS pixels with zero horizontal overflow. Choice cards measured 48 CSS pixels high. Visually reviewed the 375 px guide acknowledgment. |
| T10 | Used Tab, Enter and an arrow key to open the guide, select a scenario, and advance through the required gate. Verified visible radio focus, heading focus and its acknowledgment description. Representative new text pairs had at least 6.60:1 contrast and the default choice boundary had 3.47:1 against white. Reviewed styles for motion. |
| T12 | All 11 state tests passed. TypeScript and the Vite production build passed. |

## M3 evidence

Recorded 2026-12-01 in the M3 implementation commit.

| Test | Method and result |
|---|---|
| T01 | State and browser checks confirmed that the CBT suggestion reflects the after-shift answer, lists two alternatives, and opens the sample exercise. The browser completed the exercise without answering relevance feedback and opened the benefits-check alternative. |
| T02 | Chose human support after a work-stress answer. The therapy suggestion kept the work context. In the browser, selected a fictional Saturday slot, verified the simulated confirmation, and used Back to recover the slot. |
| T03 | Chose CBT for Riley in the guided flow and reached clinical review with the rotating-shift rationale and the fictional screening explanation. Opened and finished the review preview. State tests checked all four preferences and verified that review remains primary after previewing an alternative. |
| T04, T06, T07 | State tests and browser checks confirmed that the urgent fixture stops guided and direct paths, including after editing a completed path. Verified visible 988/911 and the absence of a care CTA on the urgent screen. Direct exploration required the standard gate before showing a suggestion. |
| T05, T08 | Returning from a mock booking restored feedback. Changing the preference recomputed the suggestion and cleared stale feedback and handoff state. Verified reset and preview repeatability in state tests. |
| T09, T10 | At 320, 375, 430 and 1280 CSS pixels, the review outcome had no horizontal overflow and feedback targets measured 44 CSS pixels. Visually reviewed the 375 px outcome. Verified visible focus and Enter activation on the primary CTA. |
| T12 | `npm test` passed all 18 state tests and `npm run build` passed. |
