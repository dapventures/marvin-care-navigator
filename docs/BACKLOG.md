# Backlog
The post-enrollment flow, mobile shell, fictional account lifecycle and member-led CBT escalation are complete. Feature development is frozen. Open items are historical or would require a separately scoped production project.

| Status | Stories | Evidence |
|---|---|---|
| Done | FND-01, FND-02 | React/TypeScript scaffold, shared tokens and native-style mobile shell verified in T09, T10 and T12. |
| Done through M4 | FND-03, FND-04 | README run and release instructions, decision log and actual prompt diary updated. AGENTS.md remains the implementation guide. |
| Done | ONB-01 | Persistent fictional demo label, original guide illustration, guided entry and sample exploration. |
| Done | ONB-02–ONB-09 | Direct comparison shows education immediately. Guided discovery branches on member intent. Optional CBT motivation and the unsure goal shape education. Education and ordinary CBT access do not require assessment; additional support or applicable clinical access opens the simulated assessment. |
| Done | TRI-01–TRI-09 | Fictional account and care scenarios, retained assessment snapshots, clinical and urgent precedence, just-in-time multi-provider context, and optional feedback. |
| Done | ONB-10 | Member home, save and exit, resume and navigation-only restart. |
| Done | ENG-01 | Simulated CBT resource entry. An actual exercise awaits content review. |
| Done through M4 | QA-01–QA-05 | Transition tests cover direct and guided entry, submission and pending, re-review, provider fulfillment, action categories and reset. The final freeze audit measured 70 reachable variants across six viewport/text configurations (420 measurements). All four standard sizes passed without vertical overflow; small and enlarged-text fallbacks retain scrolling. |
| Done | ANA-01, ANA-02 | Local inspector reports seven action categories, zero actual revenue, and question count and time to first useful care information, first interaction, assessment submission and simulated activation by scenario. Lifecycle events distinguish exit, explicit deferral, resume and restart. |
| Done | DOC-01–DOC-04 | README, spec, prompt diary, production limitations and private Sites release included. |


| ID | Priority | Story / acceptance criteria |
|---|---|---|
| FND-01 | Must | Scaffold app; documented run/build commands work |
| FND-02 | Must | Shared tokens, responsive shell and controls |
| FND-03 | Must | README and AGENTS.md maintained |
| FND-04 | Must | Decision log and actual prompt diary maintained |
| ONB-01 | Must | Clearly labeled fictional welcome and guide |
| ONB-10 | Must | Resume confirmed discovery and preserve submitted clinical snapshots on restart |
| ONB-02 | Must | Select intent from defined options |
| ONB-03 | Must | Structured answers, no free text |
| ONB-04 | Must | At least two distinct conditional question paths |
| ONB-05 | Should | Contextual acknowledgment |
| ONB-06 | Should | Progress indication reflects branch |
| ONB-07 | Must | Back and edit invalidate dependent answers |
| ONB-08 | Must | Skip optional only; safety gate intact |
| ONB-09 | Must | Direct explore option preserves safety gate |
| TRI-01 | Must | Structured scenario context |
| TRI-02 | Must | Explicit simulated routing, no diagnosis |
| TRI-03 | Must | CBT outcome and alternatives |
| TRI-04 | Must | Human therapy outcome |
| TRI-05 | Must | Clinical review outcome, no medication advice |
| TRI-06 | Must | Explain next step and member choice |
| TRI-07 | Must | Urgent support overrides ordinary outcomes |
| TRI-08 | Must | Mock handoff clearly marked |
| TRI-09 | Should | Optional recommendation relevance feedback |
| ENG-01 | Should | One first-action preview |
| ENG-02 | Could | Future nurture based on reported helpfulness, changing needs, readiness and barriers |
| ENG-03 | Could | Preference controls |
| ANA-01 | Must | Define event names and payload |
| ANA-02 | Should | Local event log, no transmission |
| QA-01 | Must | Branch and answer edit tests |
| QA-02 | Must | Safety override and skip tests |
| QA-03 | Must | Mobile layout test |
| QA-04 | Must | Keyboard, focus and contrast checks |
| QA-05 | Must | Reset repeatability |
| DOC-01 | Must | Architecture, assumptions and limitations |
| DOC-02 | Must | Actual prompts and human revisions |
| DOC-03 | Must | Production blockers |
| DOC-04 | Must | Shareable demo after verification and approval |
| DOC-05 | Should | Representative screenshots |
## Won't
Runtime AI, free text, voice, persistent clinical memory, live booking, real screening or diagnosis. Kano hypotheses: safety/privacy/autonomy must-be; guidance and time to value performance; character attractive or reverse depending on audience. Not survey-validated.


## Future production hypotheses (not implemented)
- Employer-to-app acquisition: one targeted communication and attributed mobile link.
- Optional guided discovery alongside direct pathways; required clinical protections apply across groups.
- One contextual CBT helpfulness/readiness check-in, then consented interruption recovery and reactivation.
- Investigate personalized support plans, shift-aware resources, existing AI coaching integration and connected care before building new services.
See [growth measurement and rollout](GROWTH_MEASUREMENT.md) for sequencing and success metrics. No new prototype features are planned.
