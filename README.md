# TAYA-STEPS V10

TAYA-STEPS is a shareable research prototype for preference-informed personalised early anxiety support for adolescents. V10 uses simulated discrete choice experiment inputs and simulated service scenarios. It is designed to demonstrate the proposed Study 3 workflow, not to provide clinical care.

## What V10 implements

- explicit decision framing for how early anxiety support could be organised
- six plain-language service features
- five adaptive choice tasks
- four response states: Option A, Option B, about the same, and not sure
- Bayesian posterior updating from simulated national DCE latent classes
- three hold-out validation choices that do not update the posterior
- qualitative recommendation-strength output instead of an automatic 100/100 score
- ranking restricted to options available in the active simulated service scenario
- reasons and main trade-offs for each recommendation
- priority-ordered side-by-side comparison of the top three options
- must-have feature filtering and live re-ranking
- protected parent or carer handover with independent preference estimation
- adolescent-parent concordance using percentage-point differences, without automatic utility averaging
- shared discussion-plan selection
- printable and downloadable support summary
- Study 3 feasibility feedback module
- non-identifying event log with model and scenario versioning
- JSON research-record export
- optional POST transport to a configured, approved study endpoint
- researcher view exposing model, validation and service-scenario logic
- HDS/GOLD-aligned visual and interaction patterns
- Quick Exit control for sensitive-content use
- responsive layouts, keyboard focus states and reduced-motion handling

## Simulation status

Every DCE coefficient, prior class probability, service configuration, service-availability rule, recommendation-strength rule and validation output in V10 is simulated. Nothing in this repository should be interpreted as a result from the proposed national survey or as evidence about a real service.

## Run locally

No runtime packages are required.

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Run tests

Node.js 18 or later is sufficient.

```bash
npm test
```

The test suite checks posterior normalisation, uncertainty handling, adaptive-task selection, scenario filtering, recommendation ranking, validation logic, static file references and repository content hygiene.

## GitHub Pages deployment

1. Create a repository.
2. Copy all files and folders in this package to the repository root.
3. Push to `main`.
4. In GitHub, open **Settings > Pages**.
5. Select **GitHub Actions** as the build and deployment source.
6. The included workflow deploys the static site.

The public shareable build deliberately uses `dataMode: local-export` in `assets/config.js`. No remote study endpoint is configured.

## Actual Study 3 deployment

The live feasibility study should not collect participant research data through an unapproved public GitHub Pages endpoint. V10 separates the client-side preference engine from the research-data transport. The exact record schema is in `data/research-record.schema.json` and `DATA-AND-SECURITY.md` describes the required production controls.

For live research, an institutionally approved backend can be connected by setting `studyEndpoint` in `assets/config.js` to the approved HTTPS endpoint. The receiving service should validate the JSON schema, enforce origin controls, log server-side receipt, store data in the approved research environment, and return a normal 2xx response only after durable storage.

## Important deployment boundary

The demonstration acknowledgement is not a participant information statement or consent/assent form. A live study must replace that demonstration acknowledgement with the final ethics-approved participant information, parent/carer consent and adolescent assent/consent process as applicable. V10 does not invent ethics approval details.

## Repository structure

```text
TAYA-STEPS-V10/
├── index.html
├── assets/
│   ├── app.js
│   ├── config.js
│   ├── favicon.svg
│   ├── model.js
│   ├── research.js
│   └── styles.css
├── data/
│   ├── research-record.schema.json
│   ├── service-scenarios.json
│   └── simulated-dce.json
├── tests/
│   ├── model.test.js
│   └── static.test.js
├── scripts/
│   └── audit.mjs
├── .github/workflows/pages.yml
├── ACCESSIBILITY.md
├── DATA-AND-SECURITY.md
├── DEPLOYMENT.md
├── METHODS.md
├── STUDY3-IMPLEMENTATION.md
├── TEAM-DEMO-GUIDE.md
├── README.md
├── LICENSE
└── package.json
```

## Design system status

The interface uses published Australian Health Design System colour tokens and HDS/GOLD component patterns. The repository does not use the Australian Government crest or claim to be a Department of Health and Aged Care product.
