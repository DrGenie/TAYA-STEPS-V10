# Deployment guide

## GitHub Pages for team demonstration

The included workflow deploys the static site from the repository root.

1. create a GitHub repository
2. copy the complete V10 package into the repository root
3. commit and push to the `main` branch
4. open **Settings > Pages**
5. set the source to **GitHub Actions**
6. run the workflow or push another commit

The site uses relative paths and can therefore be hosted under a project subdirectory such as `/TAYA-STEPS-V10/`.

## Local review

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Production Study 3 data collection

GitHub Pages can host the frontend but should not be treated as the research database. The production frontend can still remain static while submitting the research record to an approved HTTPS study endpoint.

In `assets/config.js`, the team would set `studyEndpoint` to the approved endpoint only after governance, security and ethics review. The client then uses the existing POST transport in `assets/research.js`.

No remote endpoint is included in the shareable ZIP because none was supplied or approved.

## Cache and version control

The build, model and scenario versions are included in the exported research record. When empirical DCE estimates or service rules change, increment the model or scenario version rather than overwriting the meaning of a prior version.
