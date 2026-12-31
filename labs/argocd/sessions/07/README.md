# Session 07: Repositories and AppProjects

**Goal:** Connect a private Git source securely; restrict allowed source and destination; diagnose an invalid project request.

Start from the previous session. See the [root setup](../../README.md).

## Restrict the Application
```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/07/project.yaml | kubectl apply -f -
argocd app set gitops-web --project course
argocd app get gitops-web
```
Test the restriction without changing the working application. The following is expected to be rejected (or report an InvalidSpecError); if a record was created, delete it non-cascading.
```bash
argocd app create blocked-example --project course --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace forbidden
argocd app get blocked-example
# If it exists:
argocd app delete blocked-example --cascade=false
```
No sync is necessary for the negative test. Do not enable auto-sync on blocked-example.

## Private connection exercise (optional if no private repository)
Create a separate disposable private GitHub repository in your own account. Add a README. In the local Argo CD UI, open Settings → Repositories → Connect Repo, choose HTTPS, and enter the private repository's URL, your GitHub username and a short-lived fine-grained token with read-only Contents access to that repository. Verify successful connection; never export the credential. Remove the connection and revoke the credential after the lab. The course Application continues to use the public fork and restricted project.

## Checkpoint
Provide a sanitized project manifest, evidence of the allowed application and rejection message. Never submit credentials.
