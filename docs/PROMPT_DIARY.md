# Prompt diary
Actual excerpts from discovery conversation, original wording preserved. Outcomes are retrospective summaries, not verbatim AI outputs.
## PD-001 — Opportunity discovery
> Give me your recommended opportunities and quantifiable thesis for each

Result: initial opportunity models; later challenged as insufficiently grounded.
## PD-002 — Frameworks
> For these and prio lets use the RICE method, Also keep in mind for the build phase later we will use MoSCoW & KANO.

Result: separate opportunity prioritization and feature scoping.
## PD-003 — Challenge assumptions
> why did we choose those expected growth numbers? whats the reasoning and should we adjust it ? based on what factors do we adjust it? How do we know its realistic?

Result: bottom-up sensitivity models, explicit uncertainty and validation needs.
## PD-004 — Reject ranking
> I'm not aligned on the priorities you ranked there were a few misguided assumptions made and I think im fine with #1 but #2 seems not like it should be there and #3 im confused how you combined.

Result: separated activation and engagement; dropped unsupported appointment intervention from top three.
## PD-005 — Dependency challenge
> This makes sense ill just play devils advicate and challenge what our end goal is and how there priorities stack towards that and if any should be a prereq to the other

Result: separate commercial ranking from execution sequence and safety/capacity gates.
## PD-006 — Product grounding
> Also review MArvins existing real platform and onboarding experience if you can find any visuals and real life screenshots of the app or experiences for context and for help in when we build and how we think about the concepts

Result: public product and brand references; authenticated experience remains unverified.
## PD-007 — Refine interaction (excerpt)
> I don't think we should have unrestricted marvin AI agent leading the acquisition part I think we could have it but I don't know if its the right first path vs having a more controlled and defined maybe walk along agent with tailored flow and only selectable responses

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
