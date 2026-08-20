# V10 change map

This file maps the 15 requested V10 improvements to the implemented code and participant workflow.

## 1. Remove artificial 100/100 certainty

Implemented. `rankServices()` no longer creates `fitIndex` or `fitLabel`. The participant sees qualitative recommendation strength. Researcher output retains utility gap, share gap and normalised entropy.

## 2. Add hold-out validation

Implemented. Three validation tasks follow the five adaptive tasks. They do not update the posterior. Predictions, responses and response times are recorded separately.

## 3. Add a real service-feasibility layer

Implemented as three explicit simulated service scenarios. The recommendation set includes only configurations marked available in the active scenario. Availability is clearly labelled as simulated.

## 4. Protect parent or carer independence

Implemented. A handover screen hides young-person results before the parent or carer begins. Their posterior and recommendations are estimated independently.

## 5. Separate “about the same” from “I am not sure”

Implemented. Indifference receives an explicit likelihood update. Uncertainty is recorded but does not change the posterior.

## 6. Separate participant and researcher modes

Implemented. Participant mode uses plain language. Researcher view exposes model version, service scenario, latent-class prior, validation architecture, event count and research-record export.

## 7. State the actual decision explicitly

Implemented before the first choice: “Which way of receiving early anxiety support would work best for you?” The tool also states that it is comparing service delivery rather than selecting clinical treatment.

## 8. Explain every service attribute in adolescent language

Implemented through an expandable six-feature guide before elicitation, plus concise help text reused in the parent or carer section.

## 9. Highlight what differs between A and B

Implemented. Attributes with different levels receive a tinted row and a text “Different” badge, so the distinction does not rely on colour alone.

## 10. Add a close-alternatives state

Implemented. If the first two options are not meaningfully separated under the simulated rule, the participant is told that two options are very close and is encouraged to compare them carefully.

## 11. Improve the “why” explanation

Implemented. Each recommendation explains preference-aligned features and one main compromise when present. Wording is explicitly preference-based, not clinical.

## 12. Add side-by-side option comparison

Implemented. The top three options are compared in a table ordered by the participant’s estimated attribute importance, with the top three priorities visibly marked.

## 13. Remove arbitrary concordance labels

Implemented. The dyad screen reports the young-person and parent or carer relative importance values and the absolute percentage-point difference. It does not classify the gap as close or different.

## 14. Add Study 3 outcome capture

Implemented. The application records task timings and behavioural events automatically and includes structured feedback on usability, comprehension, personal relevance, explanations, trade-offs, willingness to use the tool, confidence and most useful component.

## 15. Add a research-data architecture beyond a no-data static demo

Implemented at the client architecture level. The application creates a versioned non-identifying research record and can export it as JSON. `assets/research.js` also supports POST submission to a configured approved endpoint. The public shareable build intentionally leaves that endpoint unset because no institutionally approved endpoint was supplied. The production data contract is defined in `data/research-record.schema.json` and `DATA-AND-SECURITY.md`.
