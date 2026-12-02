# Prompt diary
PD-001–PD-007 are lightly edited discovery-prompt excerpts for readability; their intent is preserved. Implementation prompts below retain their original wording. Outcomes are retrospective summaries, not verbatim AI outputs.
## PD-001 — Opportunity discovery
> Give me the growth opportunities you'd recommend based on this funnel and a quantifiable thesis for each. Lets focus on what could actually drive more completed clinical visits.

Result: initial opportunity models; later challenged as insufficiently grounded.
## PD-002 — Frameworks
> For these opportunities lets use RICE to prioritize them and explain the tradeoffs. Also keep MoSCoW & KANO in mind for when we get to the build phase.

Result: separate opportunity prioritization and feature scoping.
## PD-003 — Challenge assumptions
> Why did we choose those growth numbers? Walk me through the assumptions behind them, what factors would change them and how we know they're realistic.

Result: bottom-up sensitivity models, explicit uncertainty and validation needs.
## PD-004 — Reject ranking
> I'm not fully aligned with the ranking. I think #1 makes sense but some of the assumptions behind #2 feel off and I'm not sure why we combined the ideas in #3. Lets revisit those.

Result: separated activation and engagement; dropped unsupported appointment intervention from top three.
## PD-005 — Dependency challenge
> This makes sense but let me play devils advocate. How does each priority tie back to our end goal, and is there anything that needs to happen first before the others?

Result: separate commercial ranking from execution sequence and safety/capacity gates.
## PD-006 — Product grounding
> Also review Marvin's existing app and onboarding if you can find real screenshots or public examples. I want to use their actual experience as context before we start building.

Result: public product and brand references; authenticated experience remains unverified.
## PD-007 — Refine interaction (excerpt)
> I don't think an unrestricted Marvin AI agent should lead the initial experience. What about a more controlled guided companion with tailored questions and selectable responses? Think through which approach makes more sense for the first version.

Result: guided adaptive interaction replaces open-ended AI in initial prototype.
## Implementation log
Append actual prompt, objective, output, human correction, accepted decision, test/commit evidence. Keep proposed prompts separate. No fake typos, dates or outcomes.

### PD-008 — M0 and M1 build (2026-12-01, excerpt)

> Start with M0 and M1. Initialize the app and build the mobile-first visual shell and Marvin guide experience. Focus on making it feel like a natural extension of Marvin's existing product.
>
> Keep it lightweight, frontend only, no live AI or backend. Don't build the full onboarding flow yet.

**Output:** React/TypeScript scaffold, mobile-first welcome and original guide avatar, with scripted guided-start and sample-journey previews. GitHub remains the authoring checkout and Sites uses the same commit for deployment.

**Scope decisions:** Used the repo palette, system fonts and public Marvin references. Each preview returns to the welcome screen. Persona selection and adaptive routing are deferred.

**Verification:** Clean install and production build passed. Browser checks covered mobile and desktop layouts, keyboard entry and return, visible focus, labels, contrast and motion. See the [test plan](TEST_PLAN.md). The implementation commit includes this entry.

### PD-009 — Adaptive onboarding (2026-12-01, excerpt)

> Build out the actual adaptive onboarding experience with Marvin guiding the member through short questions and selectable responses. I want it to feel like a guided experience rather than a survey or chatbot.
>
> Questions and acknowledgements should adapt based on previous selections. Keep the options relevant and easy to scan, with one question per screen, progress indication, back navigation and skip where appropriate.
>
> Separate the question config and branching logic from the UI. If a member changes an earlier answer make sure any incompatible downstream answers are cleared.

**Output:** Built the fictional scenario picker, safety gate, adaptive intent and context questions, support preference, and an end screen before care options. Kept the M1 palette and avatar. Separated question content, pure transitions and rendering.

**Scope decisions:** Used an explicit urgent fixture and placed the two U.S. resource numbers at the gate. Kept the clinical-review fixture and care outcomes in M3. Retained answers when using Back and dropped later answers once an earlier change was confirmed.

**Verification:** See the [M2 test evidence](TEST_PLAN.md#m2-evidence). The implementation commit includes this entry.

### PD-010 — Tailored care outcomes (2026-12-01, excerpt)

> Build the personalized care outcomes using the context and preferences collected during onboarding. I want the outcome to feel like a tailored next step from Marvin rather than just showing the 3 existing care options again.
>
> Show a primary suggested next step, why its relevant, alternative support options and an actionable CTA into a simulated existing Marvin experience.
>
> Include the self guided CBT, human therapy and clinical review pathways. Add the fictional scenario where someone initially prefers CBT but an approved screening outcome indicates further clinical review may be appropriate. Use an explicit fictional fixture for this, don't infer clinical needs from preferences or invent medical thresholds.

**Output:** Built three primary suggestions and simulated handoffs, a benefits-check alternative, and an optional relevance question. Riley’s preset fictional screening result takes precedence over the CBT preference. Urgent still stops both entry paths.

**Scope decisions:** Used existing public descriptions of scheduling, benefits checks and self-service exercises as workflow references. Presented clinical review as a fictional handoff. Standard paths prioritize an explicit support preference and use intent as a fallback.

**Verification:** All 18 state tests and the production build passed. Browser walkthroughs covered the four outcomes, conflicts and edits, mock handoffs, relevance feedback, safety and responsive layout. See the [test evidence](TEST_PLAN.md#m3-evidence).

### PD-011 — Corrective review before M4 (2026-12-02, full prompt)

> Before moving onto M4 I want to revisit our product direction because I think the current build has drifted from the original objective.
>
> Review the current questions, copy, branching logic and care outcomes against our product brief and flow spec.
>
> A few concerns:
>
> - We're defaulting uncertain members to CBT without enough justification.
> - We're not clearly distinguishing CBT, 1:1 therapy and medication management as the 3 actual care pathways.
> - We're collecting preferences but not enough information about member intent, readiness or barriers to care.
> - Some of the copy and CBT content assumes things we haven't validated.
> - Clinical review needs to be clearly connected to potential psychiatric assessment, not treated as a vague replacement for medication management.
>
> I want to separate member intent, clinically governed assessment and readiness. Each question should have a clear purpose and influence the flow or provide a useful measurable signal.
>
> Keep the guided companion experience and existing technical foundation. Preserve safety controls, use fictional screening results and don't invent clinical thresholds. For members who are unsure, show a neutral comparison instead of defaulting them to a pathway.
>
> Also separate demo scenario controls from the actual member experience where possible.
>
> For now don't change the application. Give me a proposed revised flow screen by screen, routing logic, exact copy changes and the associated analytics events. Identify what we can reuse and what needs to change. Add this as a proposed M3.1 corrective milestone in our plan and record the actual prompt in the prompt diary.

**Output:** Audited M3 against the brief and flow spec and added [the proposed M3.1 correction](M3_1_PROPOSAL.md) to the build plan. The proposal covers neutral comparison, three distinct pathways, separate intent and readiness, fictional assessment, and the event contract for M4.

**Evidence:** Reviewed the current question config, care routing, reducer, screen copy and public Marvin service descriptions. This entry records a proposal awaiting review.

### PD-012 — M3.1 implementation corrections (2026-12-02, full prompt)

> Reviewed the M3.1 proposal and agree with most of the changes but want to adjust a few things before implementing.
>
> 1. We still need to demonstrate actual triage beyond member preferences. Add a visible simulated clinical screening interaction so we can show how relevant clinical information could change the next step, even for someone initially interested in CBT. Use fictional results and don't invent clinical thresholds.
> 2. Readiness should influence the primary CTA, not restrict access. Someone browsing should be able to learn more and decide to take action in the same session without restarting onboarding.
> 3. Medication management needs an actionable simulated referral or clinical access handoff, not just educational content. Respect Marvins actual referral requirements and don't assume direct scheduling is available.
> 4. If someone initially says they are unsure but later expresses a clear pathway preference, use their latest preference rather than sending them back to neutral comparison.
> 5. Remove unnecessary demo explanation screens from the member journey. Keep the persistent disclaimer, external scenario controls and required safety behavior.
>
> Make sure we separately capture initial intent, care context, clinical screening status, informed pathway preference, readiness, barriers and final action. Each question should serve a clear purpose. Keep the flow short and adaptive.
>
> Review every statement for unsupported assumptions, especially anything about CBT effectiveness, specific content or clinical suitability. Use the actual 3 care pathways from the case.
>
> Update the M3.1 spec with these decisions and implement the corrected experience using our existing components and state engine. Test the revised scenarios, update the docs and actual prompt diary, commit to Github and release the existing Site.
>
> Don't move onto M4 yet.

**Output:** Implemented visible fictional screening, separate member signals, latest-preference routing, readiness-based CTA emphasis, a neutral comparison, referral and review simulations, and external demo controls. Replaced the invented CBT exercise with a simulated resource entry.

**Decisions:** The screening interaction loads a fixed result. Clinical review directs members to a simulated request about possible psychiatric assessment. The medication-management handoff states the public program’s therapist referral and continued therapy requirements. M4 remains pending.

**Verification:** The revised state tests and production build passed. Browser tests covered each care pathway, the CBT-to-review conflict, readiness, referral, Back, safety and viewport widths. See [M3.1 evidence](TEST_PLAN.md#m31-evidence).

### PD-013 — Final triage correction before M4 (2026-12-02, full prompt)

> The designs are good but the onboarding is still too generic and mostly routes members based on their stated preference rather than demonstrating meaningful triage. I want to do one final product logic correction before M4.
>
> Keep the existing design and components. Replace the current questions with the following structured flow, using conditional branching to keep it short:
>
> 1. Initial intent: independent tools, therapy, medication questions, unsure where to start, or exploring benefits.
> 2. Concerns: work stress, anxiety, low mood, sleep, difficult experiences, personal challenges, existing mental health concern, other or prefer not to answer. Allow multiple selections.
> 3. Where relevant collect duration, reported impact on daily life and current support.
> 4. If currently receiving support, ask whether its meeting their needs, helping but insufficient, not helpful, needs have changed or unsure. If seeing a therapist, distinguish Marvin vs another provider.
> 5. Where relevant ask about interest in discussing medication, current medication questions or access to a prescriber.
> 6. Show a realistic simulated clinical assessment interaction. Remove the member-facing load fictional screening result button. Use prefilled fictional assessment data and a simulated clinician-reviewed result. Do not calculate clinical suitability or medication need from our unvalidated questions.
> 7. Explain all 3 pathways clearly, including what each involves and how access works.
> 8. Personalize readiness questions and barriers based on the pathway the member is considering.
> 9. Facilitate the relevant simulated handoff, including existing therapist vs new therapist access and the appropriate medication referral process.
>
> Decision precedence should be safety, clinician-reviewed assessment result, existing provider relationship, informed preference, readiness and operational access. Unknown clinical status must remain unknown.
>
> For the primary demo scenario, use a member who initially wants CBT, reports ongoing concerns and insufficient existing support, is unsure about medication and has a fictional clinician-reviewed result indicating further psychiatric review. Explain why additional assessment is being offered without claiming that medication is necessary.
>
> The other scenarios should demonstrate independent support, therapy, explicit medication interest, uncertain members and urgent support.
>
> Each question needs to have a defined downstream purpose. Don't just use answers to change acknowledgment text. Distinguish educational actions, access actions and actual revenue events.
>
> Keep the nurture mechanism documented as the proposed future experience rather than building another full flow. It should use reported helpfulness, changing needs, readiness and barriers, not inactivity as evidence of clinical deterioration.
>
> Update FLOW_SPEC.md with the exact question copy, response IDs, display conditions, routing rules and scenario expectations before implementing. Keep all clinical and service integrations fictional and label them accurately.
>
> Then implement, test, document the actual prompt and changes, commit to Github and release the existing Site. Do not add features outside this scope or move onto M4 yet.

**Output:** Updated the flow spec before implementation and added structured intake, six editable fictional cases, separate clinician-reviewed records, pathway-specific readiness and barriers, and provider-specific simulations. The spec distinguishes educational and access actions from completed billable care and records nurture as future work.

**Verification:** The production build and all 13 state tests passed. Browser walkthroughs covered all six fixtures, a separate outside-therapist variation, navigation and responsive layout. See the [triage test evidence](TEST_PLAN.md#pre-m4-triage-evidence).

### PD-014 — Freeze the flow and implement M4 (2026-12-02, full prompt)

> Reviewed the latest build. Overall direction is good now and I want to preserve the design and architecture. A few final product corrections before we freeze the flow.
>
> - Change the primary demo scenario to a newly enrolled member who initially wants CBT, has tried self-guided support before, doesn't currently have a Marvin therapist and has a fictional clinician-reviewed result indicating further psychiatric review. Keep the existing therapist scenario as a secondary test.
> - Existing provider relationships should influence how we fulfill a selected pathway, not override an informed member preference. Preserve clinical and safety precedence.
> - Keep clinical records separate from intake answers and clearly identify when materially changed clinical context would require re-review. Don't imply the fixed result was calculated from edited answers.
> - Improve the intent and concern response labels so they're more natural and specific. Separate functional impact from frequency.
> - Make current support multi-select with explicit CBT, therapy and medication options. No support and prefer not to answer should be exclusive.
> - Shorten optional navigation for members who already know what they want. Don't bypass required clinical or safety processes.
> - Improve the three care cards to explain what each service involves, access requirements and expected commitment. Avoid unsupported claims.
> - Add one optional CBT entry question about why someone prefers self-guided support. Capture independent preference, readiness, time, cost, complementary support or browsing. This is the signal we'd use for future nurture, not a second flow.
>
> Update the spec and test these corrections. Then proceed with M4 and implement the local analytics inspector as a separate demo control.
>
> Distinguish education, self-guided activation, therapy access, existing care continuity, clinical review, referral inquiries and simulated scheduling. Don't count any simulated action as actual revenue.
>
> Keep scope tight, no new design direction or additional product systems. Update the actual prompt diary, backlog, tests and README. Commit to Github and release the existing Site.

**Output:** Updated the spec first and verified the flow corrections before adding the inspector. The default new-member review and secondary existing-therapist case use distinct access simulations. The assessment keeps its original result and flags changed context. Added an optional CBT preference signal, pathway-card details and one optional-context shortcut.

**M4:** Added a separate in-memory inspector with seven action categories and a zero actual-revenue count. Future nurture remains documented.

**Verification:** All 22 tests and the production build passed. Browser checks covered the new and existing review routes, re-review, support choices, the shortcut, inspector counts, reset and narrow widths. See [M4 evidence](TEST_PLAN.md#final-flow-and-m4-evidence).

### PD-015 — Progressive profiling (2026-12-02, full prompt)

> One additional thought before we freeze the flow. I think we're asking too many questions before members get any value and creating unnecessary dropoff opportunities.
>
> Lets use progressive profiling instead of a comprehensive intake. Start with initial intent and only the relevant discovery questions. Make duration, impact, existing support, medication questions and other context conditional based on their purpose and applicable clinical requirements.
>
> Members who already know what they want should have a shorter navigation path. Someone just exploring their benefits shouldn't need to complete a full intake to understand their options. Preserve required clinical screening and safety across all paths, including CBT-first members.
>
> Where possible replace standalone readiness questions with actionable CTAs on the pathway screen. For example Find a therapist, Learn what to expect or Maybe later can provide a readiness signal without requiring another question.
>
> Collect barriers only when relevant and make the CBT motivation question optional. We can continue learning about the member through ongoing engagement rather than trying to collect everything upfront.
>
> Keep the deeper clinical review scenario for our main demo, but make sure it isn't representative of the amount of questions every member needs to answer.
>
> Review each question and remove or defer it if the answer doesn't meaningfully influence navigation, clinical requirements or the next action. Measure question count and simulated time to first action by scenario in our analytics inspector.
>
> Preserve the current design and technical foundation. Update the flow spec and tests accordingly.

**Output:** Shortened discovery by intent, retained the fictional assessment and urgent override, and moved readiness to pathway actions. Optional barriers appear after learning or deferral. CBT motivation remains optional. The inspector shows elapsed time and questions before the first explicit action for the latest run per scenario.

**Verification:** All 19 tests and the production build passed. See [progressive profiling evidence](TEST_PLAN.md#progressive-profiling-evidence).

### PD-016 — Final guided discovery and M5 release (2026-12-02, full prompt)

> The progressive profiling changes are good. I want to make a few final tweaks before freezing the prototype.
>
> Right now the depth of guided discovery is mostly determined by the demo fixture. I want CBT-first and unsure members to get one meaningful follow-up about what they're hoping to get from Marvin, with additional optional discovery based on their answer. Don't send unsure members straight back to an unguided comparison. Keep therapy and benefits paths short.
>
> Preserve clinically required screening and safety across all paths. Don't derive clinical findings from unvalidated answers.
>
> Clarify the free CBT benefit, potential clinical coverage/copay and referral requirements on the care cards. Make sure changed intake information is identified as requiring re-review where relevant, without overwriting the original clinical finding.
>
> In the inspector distinguish time to care options, time to first interaction and time to pathway activation.
>
> After these targeted changes move onto M5. Run final tests, clean up the README, update the actual prompt diary and document the production limitations. Commit and release the existing Site.
>
> No additional features or redesigns after this.

**Output.** Added an intent-based goal question and optional focused discovery. Preserved short therapy and benefits journeys, the simulated assessment gate and urgent override. Clarified sample CBT entitlement, variable clinical costs and therapist-led referral. Added three timing measures and documented production limitations.

**Verification.** All 22 automated tests and the production build passed. Browser QA exercised CBT education and resource activation, the unsure skip and comparison, and a clinical context edit followed by an urgent scenario switch. See [M5 evidence](TEST_PLAN.md#m5-final-evidence).

### PD-017 — Correct post-enrollment decision architecture (2026-12-02, full prompt)

> I found a fundamental context issue in the current flow. Clicking Compare support options on the welcome screen immediately shows a clinician reviewed assessment even though the member hasn't shared anything. This wouldn't make sense in a real product.
>
> I want to correct the underlying decision architecture, not just the copy.
>
> Treat this as a newly enrolled member entering Marvin after signup. Member intent, concerns, clinical assessment status, readiness and service preference should start unknown unless explicitly provided through a verified existing record.
>
> Separate demo fixtures from actual navigation logic. Fixtures can provide fictional responses and simulated clinical outcomes but shouldn't automatically determine which questions appear or make an assessment result available.
>
> Make these changes:
>
> 1. Compare support options should immediately show educational cards for CBT, therapy and medication management. No assessment or intake summary just for browsing. Include a Help me decide action that enters guided discovery.
> 2. Guided discovery should start with initial intent. Remove repetitive questions. For CBT-first members ask what appeals to them about independent support, such as preference, readiness, cost, time or complementary care. For unsure members ask relevant concerns and what they're hoping to accomplish.
> 3. Show useful care information early. Defer provider questions, access requirements and optional barriers until they are relevant to the selected action. Preserve all applicable clinical and safety requirements.
> 4. Introduce explicit assessment states: not started, in progress, submitted or pending, result available and re-review needed. A new member cannot have a clinical result simply from clicking a navigation button. Release fictional results only after the corresponding simulated assessment process or an explicitly established prior clinical record.
> 5. The main demo should start with a new member who wants CBT, progresses through relevant discovery and applicable assessment, then receives a simulated clinical finding indicating further psychiatric review. Don't invent clinical scoring or imply the guide diagnoses or recommends medication.
> 6. Review all screens for whether we actually have the information we're presenting at that point. Reuse confirmed answers. Unknown or skipped information must remain unknown.
> 7. Make readiness and barriers contextual. Maybe later should have a meaningful defer or exit experience. Existing provider relationships should inform access without unnecessarily restricting other options.
> 8. Fix the large heading focus outline during ordinary pointer navigation while preserving visible keyboard focus and accessibility.
>
> Audit every possible transition including direct comparison, guided discovery, changing answers, assessment pending, existing care and reset. Replace existing tests that enforce unrealistic assessment behavior.
>
> Keep the current design system, analytics inspector and architecture where possible. Update the flow spec with a state transition table, exact screen copy, required context and purpose for every question.
>
> Measure time to first useful care information separately from assessment completion and simulated pathway activation. Don't count educational clicks or mock actions as revenue.
>
> Implement the corrections, run the journey tests, update the prompt diary and production limitations, commit to Github and release the existing Site. No additional product features.

**Output.** Direct education, intent-driven discovery and an explicit assessment lifecycle replace the original fixture-led routing. The sample reviewer can respond only after submission. Confirmed context is reused, material changes flag or invalidate prior review state, and therapist relationships shape fulfillment. Maybe later offers a return or exit. The inspector separately measures access to useful information, assessment submission and simulated activation.

**Verification.** See [post-enrollment transition audit](TEST_PLAN.md#post-enrollment-transition-audit).

### PD-018 — Native-style mobile shell (2026-12-02, full prompt)

> I also want to revise the visual experience to be a true mobile native app prototype rather than a responsive website.
>
> Keep our existing Marvin design direction, companion, care discovery logic and functionality but redesign the application shell and components around an iOS-style mobile experience.
>
> Use a modern iPhone viewport around 390x844 with a realistic device frame, rounded bezel, Dynamic Island, status bar, safe areas and home indicator when viewed on desktop. On actual mobile devices remove the redundant phone frame and use the available screen.
>
> Make each step feel like a native app screen rather than a webpage. Use native navigation patterns, compact headers, back chevrons, selectable cards, sticky bottom CTAs, scrollable content within the screen, bottom sheets for contextual information and subtle screen transitions.
>
> Keep the companion larger on the welcome screen and more compact during onboarding. Reduce oversized headings, repetitive labels and excessive vertical spacing. Make the experience thumb friendly and ensure all touch targets are appropriately sized.
>
> Move the demo scenario controls and analytics inspector outside the phone frame on desktop as collapsible presenter panels. Keep fictional scenario controls separate from the actual member experience.
>
> Don't add a bottom tab bar or build a full app outside our triage scope. Preserve the corrected decisioning, clinical boundaries, access requirements and analytics.
>
> Review every screen at mobile sizes and make sure the experience is consistent throughout, including comparison, guided discovery, assessment, care outcomes, handoffs and completion.
>
> Keep this as the same lightweight web-hosted prototype simulating a native app, no need to migrate to React Native or build an actual iOS binary.
>
> Run visual and functional checks, update the design spec and prompt diary, commit to Github and release the existing Site.

**Output.** Added the desktop iPhone frame, frameless mobile layout, compact navigation, pinned action tray, contextual sheets and separate presenter surface. Retained the existing care engine and analytics. The comparison uses shorter service, access and commitment copy, with the full terms available on the pathway.

**Verification.** All 23 journey tests and the production build passed. See [mobile shell evidence](TEST_PLAN.md#mobile-shell-visual-and-functional-checks).

### PD-019 — Account lifecycle and medication access (2026-12-02, full prompt)

> A few product gaps to address alongside our mobile native redesign.
>
> Marvin's published medication management program requires a referral from a Marvin therapist and continued Marvin therapy. But someone exploring medication management may have an outside therapist, an existing prescriber, no therapist or simply want information. Don't assume they already have a Marvin therapist.
>
> Separate medication interest, clinical appropriateness and service access. Only show current Marvin therapist information when it exists in the fictional member record or has been explicitly established. Ask about existing care relationships only when needed for access. Support multiple provider relationships and don't force someone with an outside therapist to switch.
>
> Also account for the member lifecycle. We're currently treating everyone like a new account holder completing onboarding in one session.
>
> Add a lightweight simulated account entry state for new members, existing members who haven't completed discovery, returning members with saved progress and existing members receiving care.
>
> Add native close behavior with a save and exit bottom sheet, continue where I left off and start fresh. Preserve confirmed fictional navigation progress and handle submitted or pending assessments separately. Don't clear or fabricate official clinical records. Use in-memory fictional state only, no real health data persistence.
>
> An existing account holder should be able to enter care discovery from a minimal member home rather than being forced to onboard again.
>
> Extend the analytics inspector to distinguish exit, explicit deferral, resume, restart and pathway activation. Document proposed consent-based recovery messaging but don't build live notifications.
>
> Keep this within the same care discovery flow and mobile device shell. No full authentication, member dashboard, backend or additional product systems.
>
> Update the exact flow spec, account and journey state transitions, medication access rules, tests and prompt diary. Verify the new member, outside therapist, existing Marvin therapist and interrupted onboarding scenarios before releasing the updated Site.

**Output.** Added fictional member entry states, a minimal existing-member home, and save, resume and restart. Preserved submitted snapshots and findings while allowing a fresh discovery draft. Separated education, clinical review and access to medication support. Multiple relationships can be used together and only a confirmed Marvin therapist exposes the Marvin referral route. The inspector shows lifecycle milestones separately. Documented opt-in recovery as a proposal.

**Verification.** All 31 automated tests and the production build passed. Browser checks covered new and returning members, outside care with a prescriber, a Marvin therapist, explicit multi-select, and closing and resuming before and after submission. See [account lifecycle evidence](TEST_PLAN.md#account-lifecycle-and-medication-access-checks).

### PD-020 — Fit the standard mobile journey to one screen (2026-12-02, full prompt)

> The latest lifecycle and medication updates are good. I want to do a final mobile UX pass, specifically eliminate the need to scroll during standard onboarding.
>
> Right now the phone shell looks native but the main content still behaves like a scrollable webpage. I want each standard screen to fit within the mobile viewport with the question, all applicable responses and primary action visible at once.
>
> Use 390x844 as our reference device. Improve the vertical layout, reduce unnecessary spacing and repeated labels, keep the companion compact during questions and use shorter supporting copy. Maintain readable text and minimum 44px touch targets.
>
> For the concerns question use compact multi-select cards in a two-column layout where appropriate. Use full-width cards for longer answers. Make the 3 care pathways visible together with concise descriptions and move detailed information into contextual sheets.
>
> Keep primary actions in the bottom action tray. Remove unnecessary stacked CTAs and move secondary education, benefit details, intake history and feedback into contextual sheets or separate detail views. Keep demo controls outside the member screen and use a compact persistent demo indication.
>
> Standard welcome, discovery questions, comparison, assessment introduction, submission, pending, outcomes and resume screens should not require scrolling on the reference device. Don't just hide scrollbars or clip content. Allow scrolling for detailed information, required disclosures, small-screen fallback and accessibility when necessary.
>
> Review the assessment requirement too. Don't imply that all CBT resource access requires clinical assessment unless that's established. Preserve the CBT-first psychiatric review demonstration and all applicable clinical and safety requirements.
>
> Keep the current native phone shell, account lifecycle, medication access logic and analytics. No new features.
>
> Test every reachable member screen at 390x844, 375x667, 393x852 and 430x932. Include the 320x568 fallback. Measure actual vertical overflow, verify all response options and primary actions remain visible and test with enlarged text. Record results screen by screen rather than only checking horizontal overflow.
>
> Update the design spec, test plan and prompt diary. Run the functional regression tests, commit to Github and release the existing Site.

**Output.** Reduced standard content height, used compact columns only for short concerns, and moved detail and secondary actions to sheets. Kept the bottom tray, full option labels, and natural overflow fallback. Ordinary self-guided CBT goes directly to the simulated handoff. The psychiatric-review cases and known review findings keep their checkpoint.

**Verification.** See [screen-by-screen viewport audit](TEST_PLAN.md#screen-by-screen-viewport-audit).

### PD-021 — Member-led CBT escalation and prototype freeze (2026-12-02, full prompt)

> The latest build looks good and we're ready to freeze the prototype after one final refinement.
>
> The remaining concern is that the CBT-first psychiatric review journey is still partly driven by a predefined scenario flag rather than the member expressing a need for additional support.
>
> Add a contextual opportunity for CBT-first members to explore additional support if they're unsure whether self-guided resources meet their needs. Keep ordinary CBT access low friction.
>
> Where the member explicitly expresses unmet needs, offer further guided discovery and the applicable assessment process. Keep clinical findings independently simulated and don't derive medication suitability from unvalidated answers.
>
> Make sure our primary demo clearly demonstrates the progression from initial CBT intent to discovery of additional needs, simulated clinical assessment and appropriate psychiatric review access.
>
> Preserve the current mobile design, no-scroll requirements, account lifecycle, medication access rules and analytics.
>
> Also clean up FLOW_SPEC.md so the current implementation is clearly distinguished from superseded specifications. Preserve historical product decisions and actual prompts in the decision log and prompt diary.
>
> Review the README from the perspective of an interviewer opening the repo for the first time. Make it easy to understand the problem, solution, how to run the demo, key scenarios, technical architecture and limitations.
>
> Run final regression tests and mobile viewport checks, commit to Github and release the existing Site. Freeze feature development after this. No additional features or redesigns.

**Output.** Removed the fixture-level CBT gate and added a contextual, unselected support choice. Ordinary CBT stays available. Confirming a need for more support opens guided discovery and simulated assessment. The simulated finding remains independently supplied after submission. Rewrote the current flow spec and the interviewer-facing README, and recorded the feature freeze.

**Verification.** See [prototype freeze evidence](TEST_PLAN.md#prototype-freeze-checks).

### PD-022 — Make downstream handoffs concrete (2026-12-02, full prompt)

> Review the further down steps in the flow for each route and make sure there is better detail and sample data put into the screens even if incorrect make it seem like a real product and next steps like example if supposed to meet 1:1 with a therapist therapist matching might be the next step.

**Output.** Added fictional therapist matches with care focus and sample visit times. Added worked CBT, continuity, review and medication inquiry examples with route-specific confirmation and next steps. The existing navigation, actions and analytics are reused.
