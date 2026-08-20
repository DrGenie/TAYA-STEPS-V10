# Data and security architecture

## Public shareable build

V10 uses `local-export` mode. The research record exists only in JavaScript memory for the current page session unless the user downloads it as JSON. No remote endpoint is configured and the application does not request names, email addresses, phone numbers, addresses, health records or free-text clinical information.

## Research record

The record contains:

- random session ID
- random dyad ID
- build, model and scenario versions
- timestamps
- event sequence
- adaptive task IDs, answers and response times
- posterior probability vectors
- validation predictions and answers
- recommendation ordering and diagnostics
- must-have filter events
- parent or carer workflow completion
- final discussion option and reason
- structured feasibility feedback

The schema is in `data/research-record.schema.json`.

## Production Study 3

A live research deployment should use an institutionally approved backend and data-management plan. The browser application already supports a POST transport in `assets/research.js`, but the public configuration deliberately leaves `studyEndpoint` unset.

A production receiving endpoint should, at minimum:

1. use HTTPS
2. accept only the expected origin or approved research clients
3. validate the submitted JSON against the study schema
4. reject unexpected fields or excessive payload size
5. create a server-side receipt timestamp
6. store the record only in the approved research environment
7. use access controls appropriate to the approved study team
8. retain server logs needed for audit without adding unnecessary personal data
9. follow the approved retention, withdrawal and deletion procedures
10. return success only after the record is durably stored

## Why the repository does not include a live production database

No University of Newcastle approved research endpoint, data store, authentication scheme, retention rule or ethics-approved data-management plan was provided for this build. Inventing those details would be inappropriate. V10 therefore provides the complete client event schema and transport interface without falsely presenting a public GitHub service as an approved research-data system.

## Participant information and consent

The public build contains a demonstration acknowledgement only. Live research must use the final approved participant information, parent/carer consent and adolescent assent or consent process as required by the approved protocol. No ethics reference number is fabricated in this repository.
