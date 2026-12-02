# Test plan
Status: M2 onboarding checks passed. T01–T03 and T11 remain pending. T04 and T08 passed for the gate and in-memory path respectively. Repeat them when outcomes and events are available.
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
