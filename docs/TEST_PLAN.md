# Test plan
Status: Prototype frozen. The final recorded verification on 2026-12-02 reports 36 passing regression tests, a passing production build and 70 reachable screen variants across six viewport/text configurations (420 measurements). Earlier milestone evidence below is historical. See [prototype freeze checks](#prototype-freeze-checks). Documentation-only revisions do not constitute a new test run.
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

## M3.1 evidence

Recorded 2026-12-02 in the M3.1 implementation commit.

| Coverage | Method and result |
|---|---|
| Visible clinical screening | State tests reject skip and care actions at screening. Browser checked loading the standard and flagged fictional results. The flagged route displayed the clinician note before the informed choice. |
| Uncertainty and readiness | Browser selected an unsure initial intent, then 1:1 therapy. Browsing made information the primary CTA. After learning more, the same session completed a mock booking. Access/cost help appeared for the selected barrier. State tests also exercised need-info and skip. |
| Three care pathways | Browser completed the simulated CBT resource entry and therapy booking. Medication management opened a simulated therapist referral inquiry with referral and ongoing therapy requirements. State tests also covered a health-plan inquiry from direct comparison. |
| Psychiatric review | Chose CBT on the flagged guided path and reached the clinician-review outcome. Compared CBT and verified that its educational view returned to the review route. Completed the simulated review request. State tests exercised all four informed choices and flagged direct entry. |
| Urgent stop | Applied the urgent fixture after a completed review. The browser showed 988/911 immediately with zero member-page buttons. State tests rejected attempts to enter, continue, skip or go back on the urgent fixture. |
| Back, edit and reset | Browser Back restored a sample appointment slot and the external controls restored the standard journey. State tests confirmed upstream edits clear later barrier, handoff and feedback state, while unchanged answers restore the saved path. |
| Responsive and keyboard | Checked comparison at 320, 375, 430 and 1280 CSS pixels. No horizontal overflow and cards measured at least 71 CSS pixels tall. Checked keyboard entry and visible heading focus after loading the screening result. |
| Build | `npm test` passed all 11 revised state tests. `npm run build` passed. |

## Pre-M4 triage evidence

Recorded 2026-12-02 in the triage correction commit.

| Coverage | Method and result |
|---|---|
| Intake and reviewed result | Browser completed the default CBT case through a simulated Marvin therapist review request. Confirmed editable prefilled multiple concerns, duration, impact, insufficient support and medication uncertainty. The intake and fixed clinical record appeared in separate sections, with no load control. State tests confirmed edits to answers preserve the separate reviewed result. |
| Three pathways and uncertainty | Browser completed a CBT resource preview, a simulated new therapy appointment and a health-plan referral inquiry. The unsure and medication cases displayed unknown clinical status. The unsure case showed equal comparison cards and progressed to a therapy preview after the member chose it. |
| Provider access and readiness | Browser exercised the outside-therapist path with changed needs, including the topic about working with another therapist. The browsing scenario opened therapy information, then a scheduling preview in the same session. State tests covered existing Marvin therapy, unspecified providers, current prescriber questions and a therapist referral. |
| Safety, edits and reset | Browser applied the urgent fixture following an access preview and showed 911/988 with zero member-action buttons. Back retained the simulated slot. State tests checked both entries, invalid/optional skips, the exclusive decline response, provider and result precedence, and clearing stale actions and feedback. |
| Responsive and keyboard | Browser verified visible checkbox focus and the eight-row assessment summary at 320, 375, 430 and 1280 CSS pixels without horizontal overflow. |
| Build and state checks | `npm test` passed all 13 state tests. `npm run build` passed. |

## Final flow and M4 evidence

Recorded 2026-12-02 in the M4 implementation commit.

| Coverage | Method and result |
|---|---|
| Primary and secondary | Browser completed the new-member simulated review through an access team and the secondary review through a Marvin therapist. The fixed assessment and patient-reported history remained distinct. |
| Intake corrections | In the browser, viewed separate frequency and functional-impact questions, combined CBT and medication, and verified exclusive decline and no-support choices. Exercised the optional CBT reason and skipped optional context while retaining the required assessment. |
| Re-review and preference | Changed a previously reviewed duration in the browser. The original result stayed visible and the outcome offered an updated review request. State tests covered provider fulfillment without overriding CBT or medication and urgent precedence. |
| M4 local events | State tests exercised all seven categories, fixed assessment events in demo scope, structured answer and context-skip changes, and reset and scenario isolation. In the browser, therapy access incremented on opening scheduling. Simulated scheduling incremented on slot confirmation, actual revenue stayed zero, and Start over cleared counts. |
| Responsive | Checked the open inspector at 320, 375, 430 and 1280 CSS pixels without horizontal overflow. |
| Build | `npm test` passed all 22 tests, including 17 flow and 5 analytics tests. `npm run build` passed. |

## Progressive profiling evidence

Recorded 2026-12-02.

| Coverage | Method and result |
|---|---|
| Short paths | State tests verified that CBT, benefits and unsure paths ask intent only. Therapy asks one provider question. Medication asks about the request and collects provider context only for access or discussion. Both entries retain the assessment acknowledgment. |
| Browser walkthrough | Verified CBT and benefits reached their first demo action after one question. New therapy reached it after two, and medication access after three. Choosing therapy from benefits showed pathway details before asking a provider question at the handoff. |
| Review and safety | Browser confirmed nine questions in the default clinical review case and an urgent stop before any questions. State tests confirmed ten in the existing-therapist review case, distinct handoffs, re-review and the fixed clinician result. |
| Readiness and profiling | Verified that Maybe later and an optional CBT answer left the inspector at No action yet. Learn and Proceed remained available. The optional barrier and motivation choices do not advance or block the flow. |
| Measurement | State tests used known timestamps, verified one first-action event, excluded repeated and post-action questions, and preserved scenario summaries while clearing old event logs. Browser confirmed the inspector retained summaries when changing scenarios and fit at 320 and 1280 CSS pixels. Elapsed times are demo interaction times. |
| Build | `npm test` passed all 19 tests. `npm run build` passed. |

## M5 final evidence

Recorded 2026-12-02.

| Coverage | Method and result |
|---|---|
| Guided discovery | Browser completed a clear self-guided goal in two questions and skipped optional discovery after the unsure member selected help deciding. Checked that the guided comparison still showed the three pathways. State tests covered goal routing, conditional discovery, and keeping the therapy and benefits paths short. |
| Assessment and safety | Browser passed through the required assessment on both short paths. In the deeper CBT-first scenario, changing duration displayed the re-review notice and kept the original fictional clinician finding. The outcome still surfaced possible psychiatric assessment. Switching to the urgent scenario showed 911 and 988 without a continue-to-options action. State tests verified the assessment gate, urgent override, back navigation and incompatible state clearing. |
| Benefits and access | Browser checked the no-cost sample CBT benefit, therapy coverage and copay wording, and therapist referral with continued Marvin therapy for the medication management program. State tests covered the card wording and service handoffs. |
| Analytics | Browser saw care options become available first, Maybe later set first interaction, and completing the resource simulation set activation. Automated checks used known timestamps, excluded optional inline profiling from counts, and verified that simulated handoffs generate zero actual revenue events. |
| Build | All 22 automated tests passed, including 14 onboarding tests and 8 analytics tests. The production build passed. |

## Post-enrollment transition audit

Recorded 2026-12-02. This audit supersedes earlier assessments of when clinical findings become available.

| Coverage | Evidence |
|---|---|
| Education and discovery | Browser verified all three care cards on direct entry with no assessment or result, followed by Help me decide and intent-first discovery. Automated tests covered all five intent branches, CBT motivation, unsure concerns and goal, and reuse of confirmed concerns. Identical committed responses follow the same branch across all non-urgent fixtures. |
| Assessment lifecycle | Browser verified the CBT-first journey through start, submission, visible pending, and the fictional result after checking review. Clicking through ordinary navigation never exposes a result. Browser exercised an unavailable result and continued education while pending. Automated tests also rejected premature result requests and handoff bypasses. |
| Changes and reset | Browser edited a reported impact after review, saw re-review with the original finding, completed the updated review simulation and reset to welcome. Automated tests checked stale pending submission invalidation, back and replay, cancellation of incompatible downstream answers and clearing all active context on reset. |
| Access and defer | Browser completed the existing Marvin therapist review and used Maybe later to finish and return. Automated tests covered new therapy, existing and outside-care fulfillment, provider reuse across pathways, medication referral and urgent precedence. |
| Focus and safety | Browser measured heading focus after pointer and keyboard navigation. Pointer navigation had no outline, while keyboard navigation retained a solid outline on the focused heading. The urgent scenario showed the existing resources and stopped member actions. |
| Analytics | Browser showed separate timings for first care information, assessment submission, interaction and simulated activation. Automated timestamp assertions distinguished all four, including pending without activation. Education, deferral and mock actions do not produce actual revenue. |
| Build | All 23 automated tests and the production build passed. |

## Mobile shell visual and functional checks

Recorded 2026-12-02. Browser checks used viewport emulation against the production build.

| Coverage | Evidence |
|---|---|
| Desktop handset | Measured a 390 × 844 screen at a 1280 × 900 browser viewport. Checked handset chrome, the off-device presenter panels and a sheet anchored to the handset. |
| Frameless mobile | Checked the 320 × 568, 390 × 844 and 430 × 932 layouts. The phone chrome was hidden and the content fit without horizontal overflow. At 320 × 568, scrolling to the last comparison card moved the internal content 371.5 px and left the bottom action tray in place. |
| Welcome, comparison and discovery | Inspected welcome and comparison, then traversed intent, CBT motivation, unsure concerns and goal, learning and defer/return. Direct comparison showed education without an assessment. |
| Assessment and outcomes | Traversed assessment start, all reportable context, submission, pending, unavailable review, result and edited-context re-review. Checked the urgent stop and its existing resources. |
| Handoffs and completion | Completed independent CBT, simulated therapy booking, medication referral, existing Marvin therapist review and updated review. Confirmed navigation and reset within the shared shell. |
| Sheets, focus and presenter | Confirmed keyboard-visible heading focus, focus inside a contextual sheet, Escape dismissal with focus restoration, and Done dismissal. Opened both presenter surfaces and confirmed mobile scenario changes returned to a fixed member viewport. The separate inspector retained its timing and revenue readouts. No browser console errors in the final desktop check. |
| Build | All 23 automated journey tests and the production build passed. |

## Account lifecycle and medication access checks

Recorded 2026-12-02. Browser walkthroughs used the 390 × 844 mobile viewport against the production build.

| Coverage | Evidence |
|---|---|
| New and returning | Browser opened new-member discovery, dismissed the close sheet with Keep exploring, then saved and resumed at the same question. An unconfirmed choice was discarded. The returning fixture resumed its seeded confirmed intent. |
| Pending and released | Browser submitted the sample assessment, saved, saw the pending status on member home and used Start fresh. Re-entering governed access restored pending and checking simulated review revealed the original fixture finding. Tests covered unchanged submitted snapshots, re-review after edits, restart after findings, and isolated fictional accounts. |
| Outside therapy and prescriber | Browser entered from member home, opened medication education without assessment or provider questions, and then completed the simulated outside-therapist inquiry. The access handoff offered the known outside therapist and prescriber and omitted the Marvin referral. |
| Existing Marvin and undisclosed care | Browser entered a recorded Marvin member account and completed the simulated therapist referral inquiry. A separate existing-account case showed the multi-select question only after assessment. Outside therapy and a prescriber could be selected together and resumed on the access screen. Tests covered no provider, current medication, multiple provider types and exclusive responses. |
| Lifecycle analytics and shell | Browser confirmed the close sheet was aligned to the mobile screen and had focus. The inspector showed exit, explicit deferral, resume, restart, simulated activation and actual revenue. Automated tests checked separate event counts, elapsed time and zero revenue. No browser console errors. |
| Build and regressions | All 31 automated tests and the production build passed. Tests include the existing urgent override and approved assessment gates. |

## Screen-by-screen viewport audit

Recorded 2026-12-02. Rendered 66 reachable screen variants using the real React views and states reached through the flow reducer. Chromium measured each variant at five viewport sizes and at 200% root text on the 390 × 844 viewport, for 396 measurements. The audit used a temporary local harness. Production-build browser walkthroughs also exercised the actual controls.

**Result.** At 390 × 844, 375 × 667, 393 × 852 and 430 × 932, every measured screen had zero vertical overflow and every response or pathway card and primary action was visible. At 320 × 568, 11 variants used the scroll fallback. At 200% text, 60 used it. Every pinned action stayed in the viewport. Every measured response card, action and context trigger met the 44 px minimum. No variant had horizontal overflow.

**Functional checks.** At 320 × 568, focusing the last concern scrolled the content 182 px while Continue stayed in place and submitted the response. At 200% text, the same option was reachable after about 834 px of internal scrolling, with Continue still pinned. The enlarged coverage sheet accepted focus, scrolled vertically and closed with Escape. At 375 × 667, all five medication handoff choices fit and the outside-therapist inquiry completed. Browser walkthroughs separately checked the direct ordinary CBT preview, the CBT-first psychiatric review including save and resume, assessment detail, feedback and deferral. All 33 automated regression tests and the production build passed.

The size columns show `scrollHeight − clientHeight` in CSS pixels. **Cards** counts initial response or pathway cards. **Tray** includes the primary action and optional Skip where applicable. A zero-action screen uses header navigation or the urgent resource copy. The final column lists cards requiring scroll at 320 × 568 and at 200% text, respectively. All other sizes showed every card immediately.

| Screen variant | Cards | Tray | 390 × 844 | 375 × 667 | 393 × 852 | 430 × 932 | 320 × 568 | 390 × 844 at 200% | Cards below fold, 320 / 200% |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Welcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 370 | 0 / 0 |
| Member home | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| Member home with Marvin therapist | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| Returning member home | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| Initial intent | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 459 | 0 / 3 |
| CBT motivation | 6 | 2 | 0 | 0 | 0 | 0 | 43 | 825 | 1 / 5 |
| Resume at question | 6 | 2 | 0 | 0 | 0 | 0 | 43 | 825 | 1 / 5 |
| Concerns | 9 | 1 | 0 | 0 | 0 | 0 | 182 | 834 | 3 / 7 |
| Goals after concerns | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 579 | 0 / 4 |
| Comparison | 3 | 1 | 0 | 0 | 0 | 0 | 13 | 706 | 0 / 3 |
| Guided comparison | 3 | 1 | 0 | 0 | 0 | 0 | 13 | 767 | 0 / 3 |
| Benefits comparison | 3 | 1 | 0 | 0 | 0 | 0 | 13 | 706 | 0 / 3 |
| CBT outcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 108 | 0 / 0 |
| CBT learning-first outcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 108 | 0 / 0 |
| CBT alongside care | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 253 | 0 / 0 |
| CBT cost outcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 108 | 0 / 0 |
| Therapy outcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 6 | 0 / 0 |
| Medication outcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 169 | 0 / 0 |
| Medication intent | 3 | 1 | 0 | 0 | 0 | 0 | 0 | 417 | 0 / 3 |
| CBT education | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 117 | 0 / 0 |
| Therapy education | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 105 | 0 / 0 |
| Medication education | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 493 | 0 / 0 |
| Education with optional help | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 233 | 0 / 0 |
| Deferred | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 191 | 0 / 0 |
| Deferred with barrier | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 306 | 0 / 0 |
| Finished for now | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| Assessment introduction | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 4 | 0 / 0 |
| Assessment concerns | 9 | 1 | 0 | 0 | 0 | 0 | 182 | 834 | 3 / 7 |
| Assessment resume introduction | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 4 | 0 / 0 |
| Functional impact | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 623 | 0 / 4 |
| Current support | 7 | 2 | 0 | 0 | 0 | 0 | 57 | 610 | 1 / 6 |
| Support helpfulness | 5 | 2 | 0 | 0 | 0 | 0 | 0 | 441 | 0 / 4 |
| Assessment submission with answers | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 14 | 0 / 0 |
| Assessment submission without answers | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| Assessment pending | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 83 | 0 / 0 |
| Pending member home | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 70 | 0 / 0 |
| Resume pending assessment | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 83 | 0 / 0 |
| Submitted assessment review | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 137 | 0 / 0 |
| Pending with no result available | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 202 | 0 / 0 |
| Edited pending assessment summary | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 75 | 0 / 0 |
| Pending with edited answers | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 228 | 0 / 0 |
| Psychiatric review result | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 276 | 0 / 0 |
| Result kept on member home | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 115 | 0 / 0 |
| Re-review result | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 365 | 0 / 0 |
| Psychiatric review outcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 684 | 0 / 0 |
| Re-review outcome | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 478 | 0 / 0 |
| Psychiatric review education | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 358 | 0 / 0 |
| Re-review education | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 202 | 0 / 0 |
| Therapist relationships | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 485 | 0 / 4 |
| Access team review handoff | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 160 | 0 / 0 |
| Review completion | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 37 | 0 / 0 |
| Marvin therapist review handoff | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 285 | 0 / 0 |
| Re-review handoff | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 127 | 0 / 0 |
| Re-review completion | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 37 | 0 / 0 |
| No additional review result | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 322 | 0 / 0 |
| First therapy handoff | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 248 | 0 / 2 |
| Therapy completion | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 82 | 0 / 0 |
| Existing therapy handoff | 3 | 1 | 0 | 0 | 0 | 0 | 20 | 740 | 0 / 3 |
| Therapy continuity completion | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 82 | 0 / 0 |
| Medication care relationships | 6 | 1 | 0 | 0 | 0 | 0 | 20 | 546 | 1 / 4 |
| Medication referral handoff, all roles | 5 | 1 | 0 | 0 | 0 | 0 | 137 | 1028 | 2 / 5 |
| Medication inquiry completion | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 127 | 0 / 0 |
| Current medication handoff | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 582 | 0 / 2 |
| Ordinary CBT handoff | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 26 | 0 / 0 |
| Ordinary CBT completion | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| Urgent support | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 37 | 0 / 0 |

## Prototype freeze checks

Recorded 2026-12-02. All 36 regression tests and the production build passed. In the production build at 390 × 844, the default fixture opened and completed the ordinary CBT preview without assessment. A second run confirmed that **Explore more support** started with no answer selected. The member explicitly requested more support, entered and submitted fictional context, saved and resumed while pending, checked simulated review and completed the psychiatric-review handoff. The inspector recorded the additional-support action, response, submission, finding and completed handoff separately. The browser reported no console errors.

Re-ran the [viewport audit](#screen-by-screen-viewport-audit) with 70 reachable variants and 420 measurements. All 70 fit without vertical overflow at each of the four standard sizes. All response cards and primary actions fit at those sizes. At 320 × 568, 12 variants used vertical scroll. At 390 × 844 with 200% text, 64 did. Tray actions remained visible throughout. There was no horizontal overflow or measured response, action or context target under 44 px.

The table shows vertical overflow in CSS pixels for new or directly affected variants. The previous section preserves the earlier measurements.

| Screen | 390 × 844 | 375 × 667 | 393 × 852 | 430 × 932 | 320 × 568 | 390 × 844 at 200% |
|---|---:|---:|---:|---:|---:|---:|
| CBT overview | 0 | 0 | 0 | 0 | 0 | 278 |
| CBT education | 0 | 0 | 0 | 0 | 0 | 275 |
| Additional support choice | 0 | 0 | 0 | 0 | 0 | 232 |
| Resume at additional support choice | 0 | 0 | 0 | 0 | 0 | 232 |
| Compare from the support choice | 0 | 0 | 0 | 0 | 13 | 706 |
| Direct CBT in the primary fixture | 0 | 0 | 0 | 0 | 0 | 26 |
| Assessment introduction | 0 | 0 | 0 | 0 | 0 | 4 |

## Downstream handoff examples

Recorded 2026-12-02. A browser test selected Jordan Park from the sample matching screen and verified the selected provider and time in the confirmation. It also opened the completed CBT thought record and completed the existing-therapist, clinical-review, re-review, medication referral and current-prescriber examples. The 70-variant, 420-measurement viewport audit found no vertical overflow at the four standard mobile sizes. All 38 regression tests and the production build passed.
