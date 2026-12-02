# Marvin Care Navigator — live demo walkthrough

**Presenter guide | 4–5 minutes | Slide 3 of the core case presentation**

[Open the hosted prototype](https://marvin-care-navigator.daquonp7.chatgpt.site) · [Current flow specification](FLOW_SPEC.md) · [Prompt diary](PROMPT_DIARY.md) · [Test evidence](TEST_PLAN.md#prototype-freeze-checks) · [Production limitations](PRODUCTION_LIMITATIONS.md)

## Before sharing (not part of the demo)

- Verify access to the private Site. Open the deck in Presenter View and the prototype in a separate tab. Keep the repo available for questions.
- Use desktop at a comfortable zoom; keep the phone frame and presenter controls visible. Reload to clear fictional tab-local state. Confirm the primary new-member CBT-to-psychiatric-review scenario in Demo controls; do not switch fixtures mid-story.
- Do not enter real member information. All inputs, clinical findings, bookings and handoffs are fictional. No backend or live AI.
- Rehearse the path once. If the live site fails, explain the flow from the slide and current spec; do not pretend the live demo worked.

## Main storyline (show, then explain)

A newly enrolled healthcare worker wants independent support. They can browse and start CBT freely. Later, they express that their current support isn't enough. The experience responds to that signal, offers a simulated assessment, and illustrates a clinician-reviewed next step. Clinical decisions do not come from member preference or an AI model.

| Time | Section | Action | Talking point |
|---|---|---|---|
| 0:00–0:20 | Set the scene | Show the welcome | “We're starting after enrollment. Instead of forcing a member to choose a service without context, I'm giving them two ways to get useful information.” |
| 0:20–0:45 | Direct comparison | Select **Compare support options**. Show the three cards and **Access and coverage** if useful. | “Someone who already knows what they want shouldn't have to complete an intake. They can understand CBT, therapy and medication management, including access requirements, without a clinical assessment just to browse.” |
| 0:45–1:10 | Guided discovery | Select **Help me decide** (or Back to welcome, then **Start with Marvin**). Choose **Try tools on my own** and confirm. | “This is a controlled adaptive companion, not an open-ended chatbot. It starts with the member's intent and only asks questions that can influence their experience.” |
| 1:10–1:30 | Motivation | At **What appeals to you about self-guided support?**, choose e.g. **I need something that fits my schedule**, or skip if appropriate. Continue to **Explore self-guided CBT**. | “Understanding why someone prefers CBT helps us distinguish convenience, cost, readiness and preference. It doesn't tell us whether they clinically need medication.” |
| 1:30–1:50 | Protect ordinary CBT | Point to **Preview a CBT resource**. Optionally open it to show the simulated resource, then return to the CBT overview using Back; if needed reload and repeat the short guided path. | “Self-guided support is a valuable destination on its own. We're not creating a mandatory assessment gate or forcing therapy.” |
| 1:50–2:10 | Additional need | Select **Explore more support**. At **What would help you next?**, choose **I need more support than self-guided tools alone**. | “This is the key signal: the member explicitly tells us their needs aren't being met. The options are neutral and unselected, and they can still compare or continue CBT.” |
| 2:10–3:00 | Simulated assessment | At **Before you take this step**, select **Start sample assessment**. Complete the applicable questions; example fictional choices: **Worry or anxiety**, **Trouble sleeping**; **Some activities take more effort**; **Self-guided CBT tools**; **It helps, but I still need more support**. Continue through any applicable prompts. | “We progressively collect relevant context rather than make everyone answer a lengthy intake. The responses help describe the member's situation; they are not scored to determine medication suitability. The actual clinical protocol must be established by qualified clinicians.” |
| 3:00–3:25 | Review and submit | At **Check what you'll submit**, open **Your assessment answers** if needed; select **Submit sample assessment**. Show pending state before selecting **Check simulated review**. | “A real new member doesn't already have a clinical finding. We have an explicit submitted record and a pending review before any result can be presented.” |
| 3:25–3:55 | Fictional finding | Show **Your sample assessment result**. Select **Talk with a clinician about a possible psychiatric assessment**; follow any applicable provider-context prompts and show the mock access request. | “The fictional clinician finding is independently supplied after submission. We're facilitating professional review, not diagnosing or prescribing. A psychiatric evaluation is a possible next step, subject to actual referral rules and availability.” |
| 3:55–4:25 | Measurement | Open **Analytics inspector** outside the phone frame. Highlight useful-information timing, discovery and assessment events, the simulated handoff and zero actual revenue. | “I'd instrument each transition, distinguish education from activation, and connect actual completed visits to the system of record in production. This prototype demonstrates instrumentation, not revenue impact.” |
| 4:25–4:50 | Close | Return to presentation and transition to nurture. | “The same principle extends into engagement: ask whether support is working, act on expressed needs, and preserve choice. This is a functional example of one flow, not a clinical system.” |

Screen wording follows the frozen flow spec. Optional questions and handoffs depend on confirmed responses and fixture context; don't force a screen that is legitimately skipped.

## The must-say limitation

“The prototype illustrates a CBT-first member expressing unmet needs and then going through independently simulated clinical review. It does not detect an undisclosed psychiatric need from browsing alone. For production, I'd work with clinical services to establish approved screening opportunities across applicable pathways, including CBT-first members who have not asked for more support. I'd investigate reuse of Marvin's existing assessments instead of inventing clinical thresholds.”

Ordinary CBT remains available. Never equate an assessment, a review request, a mock booking or a completed simulated handoff with actual clinical care. Do not say that PHQ-9 or GAD-7 determines medication suitability.

## Backup paths (only if asked)

- **Direct therapy:** use Demo controls for the therapy scenario; demonstrate education and access. Note that applicable assessment and fulfillment requirements depend on verified context.
- **Existing Marvin therapist:** choose the corresponding fixture and show how a confirmed relationship enables the simulated therapist referral/continuity route.
- **Outside therapist/prescriber:** choose the corresponding fixture; explain why the product must not invent a Marvin therapist or force a switch. Current published medication program requirements still need confirmation before live deployment.
- **Save and resume:** close during an unfinished or pending flow, select **Save and exit**, then **Continue where I left off** from member home. Explain confirmed progress versus submitted clinical records; Start fresh clears navigation/unsubmitted drafts, not an official finding.
- **Urgent support:** switch to the urgent fixture only when asked, after the main journey. Explain that an upstream fictional safety flag overrides ordinary navigation; this is not a validated crisis detection engine.

## AI talking points (60 seconds; main deck's AI slide)

“I used ChatGPT for discovery, prioritization and requirements, and Codex for implementation. I supplied branching rules, constraints, acceptance criteria and test cases. My strongest corrections were separating clinical review from preference, removing premature findings, reducing friction through progressive profiling and replacing fixture-driven CBT escalation with a member-led choice. I didn't trust AI-generated clinical thresholds, eligibility assumptions or commercial forecasts. The final runtime is deterministic; there is no live LLM making clinical decisions.”

Actual evidence: PD-017 (assessment lifecycle), PD-015 (progressive profiling), PD-019 (account and medication access), PD-020 (mobile fit), PD-021 (member-led CBT escalation). PD-001–PD-007 are lightly edited for readability and labeled as such; implementation prompts retain original wording. The freeze audit documents 36 passing regression tests, a passing build, 70 screen variants and 420 viewport/text measurements. This is recorded prototype verification, not a fresh test run or clinical validation.

## Bridge to the business discussion

- North Star: completed initial clinical visits per 1,000 eligible members, rolling 90 days. Clinical appropriateness is a separately reviewed guardrail.
- P1: incremental first therapy sessions per 1,000 targeted eligible employees. P2: initial clinical visit completion rate among new members within 90 days. P3: 90-day CBT-to-clinical completion rate.
- First triage test: optional Help me decide alongside the existing menu; preserve direct access and required clinical protections in both comparison groups.
- Biggest risk: adding friction or inappropriate steering that displaces existing successful care; monitor direct access, abandonment, clinical review, care fit and capacity.
- Nurture is a future pilot, not a built messaging engine. Start with one voluntary check-in, then investigate personalized plans and connected care using existing resources/AI coaching where validated.
- A four-week pilot is conditional on existing integrations, approved clinical rules and team availability. Mature clinical outcomes need follow-up.

**Delivery tip:** narrate the product decision, not every tap. If time is short, show direct comparison, CBT intent, additional-support selection, submission/pending and fictional result. Leave secondary scenarios and the inspector details for Q&A.
