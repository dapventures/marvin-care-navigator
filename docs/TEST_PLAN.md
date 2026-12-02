# Test plan
Status: T09, T10 and T12 passed for the M0–M1 shell. The remaining cases are pending.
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
