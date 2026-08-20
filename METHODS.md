# TAYA-STEPS V10 methods specification

## Purpose

V10 demonstrates how national DCE estimates could be translated into an individual preference-informed recommendation workflow for Study 3. All numerical inputs in this build are simulated.

## 1. Decision scope

The participant decision is: **Which way of receiving early anxiety support would work best for you?**

The prototype compares service-delivery configurations. It does not diagnose anxiety, determine treatment need, choose a clinical treatment, estimate treatment effect or replace practitioner judgement.

## 2. Simulated national DCE prior

The demonstration prior contains four simulated latent classes with probabilities summing to one. Each class has level-specific utility coefficients for six attributes:

1. start time
2. contact mode
3. professional support
4. parent or carer involvement
5. practitioner continuity
6. family cost per appointment

For class c and service configuration j:

`U_cj = beta_c' X_j`

The class labels, priors and coefficients are demonstration values only.

## 3. Adaptive individual elicitation

Each participant completes five tasks. After each task the posterior class probabilities are updated using Bayes' rule.

For a binary A versus B task, the simulated class-specific probability of A is:

`P(A|c) = logistic(U_cA - U_cB)`

Responses are handled as follows:

- **Option A**: update using the class-specific probability of A
- **Option B**: update using the class-specific probability of B
- **About the same**: update using an indifference likelihood concentrated near a 0.5 modelled probability
- **Not sure**: record the response and response time but do not update the posterior

The next task is selected from unused candidate tasks using posterior-weighted between-class discrimination with a balance penalty for tasks predicted to be overwhelmingly one-sided.

## 4. Hold-out validation

After the five adaptive tasks, the posterior is frozen. The participant then completes three pre-specified validation tasks. These tasks do not update the posterior.

For each validation task the client records:

- predicted probability of A and B
- predicted higher-probability option, with a close state when P(A) lies between 0.45 and 0.55
- participant response
- response time

The demonstration summary reports directional agreement only for A/B responses. “About the same” and “not sure” responses remain visible but are not forced into a directional accuracy denominator.

This provides a prototype of the Study 3 question: can an abbreviated elicitation process predict subsequent choices in people who were not used to estimate the national DCE model?

## 5. Individual posterior preference profile

Posterior-weighted level coefficients are calculated as:

`beta_i(a,l) = sum_c P(c|responses_i) beta_c(a,l)`

Attribute importance is the range of posterior-weighted level coefficients within each attribute, normalised across all six attributes to 100 percent. The participant interface prioritises the top three attributes and keeps the full six-attribute profile available on request.

## 6. Feasible service set

The recommendation engine does not rank every mathematically possible DCE combination. It ranks only the service configurations marked available in the active simulated research scenario.

Three service scenarios are included to demonstrate this constraint:

- balanced simulated service scenario
- digital-first simulated scenario
- continuity-limited simulated scenario

A must-have feature filter can further restrict the feasible set. If no option remains, the interface explicitly reports that the requirement cannot be met within the active scenario.

## 7. Recommendation ranking

For individual i and feasible service configuration j:

`V_ij = sum_c P(c|responses_i) beta_c' X_j`

Softmax shares are calculated for research diagnostics but are not shown to participants as treatment probabilities or success probabilities.

The participant sees:

- rank 1 as best fit for preferences
- rank 2 as a close alternative
- rank 3 as another available option

The application does not normalise the first option to 100/100.

## 8. Recommendation strength

V10 reports qualitative strength based on the gap between the first and second options and the distribution of simulated preference shares. The interface can state that two options are very close, that one option stands out more clearly, or that there is a leading option with meaningful alternatives.

The exact threshold rules in V10 are demonstration rules. A real study should prespecify and validate any categorical interpretation before participant use.

Researcher output retains:

- top-two utility gap
- top-two share gap
- normalised entropy

## 9. Explanation and trade-offs

Each recommendation explains why it ranked where it did by comparing posterior-weighted attribute-level contributions with the other feasible options. The interface also identifies one main compromise when an attribute-level contribution is meaningfully below the comparison-set mean.

The language is preference-based. It does not claim clinical superiority.

## 10. Parent or carer workflow

The parent or carer completes an independent adaptive and validation sequence after a protected handover screen. The young person's results are hidden during the parent section.

The two posterior utility profiles are never averaged automatically.

The concordance screen reports:

- relative attribute importance for each person
- absolute percentage-point difference by attribute
- separate rank positions for every feasible service configuration

A conversation-starter option is identified using a minimax rank rule only for presentation. It is not described as a combined clinical recommendation.

## 11. Shared discussion plan

The dyad or young person can select any option available in the active scenario and record why that option is taken forward. The reasons include first recommendation, trade-off comparison, parent discussion, must-have feature or another preference-related reason.

## 12. Study 3 feasibility outcomes captured by the prototype

Automatically recorded:

- session and dyad identifiers
- model and scenario versions
- adaptive task sequence
- responses and response times
- unsure and indifference responses
- posterior after every adaptive task
- validation predictions and responses
- recommendation ordering
- recommendation-strength diagnostics
- use of the must-have filter
- parent section completion
- concordance view use
- final option selected
- reason for taking the option forward
- completion timestamp

Participant feedback module:

- ease of use
- clarity of questions
- perceived fit of results
- usefulness of recommendation explanations
- usefulness of side-by-side comparison
- willingness to use a similar tool for early anxiety support
- confidence explaining the final choice
- most useful tool component

The V10 feedback items are original demonstration items and are not presented as a validated scale.

## 13. Research data transport

The public build stores the record in memory and allows JSON export. `assets/research.js` also supports POST submission to a configured HTTPS endpoint. The public build leaves `studyEndpoint` as null because no institutionally approved production endpoint has been supplied.

The data contract is defined in `data/research-record.schema.json`.

## 14. Interpretation boundary

Nothing in V10 is empirical evidence. The tool demonstrates an analysis and implementation architecture only. Before a live Study 3, simulated DCE estimates, service scenarios, recommendation thresholds, participant information, outcome measures and data governance must be replaced or confirmed through the actual research protocol and ethics-approved procedures.
