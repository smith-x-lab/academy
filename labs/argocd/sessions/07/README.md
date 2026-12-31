# Session 07: Repositories and AppProjects

**Goal:** Connect a private Git source securely; restrict allowed source and destination; diagnose an invalid project request.

## Before you start

- `gitops-web` is recovered after [Session 06](../06/README.md). Use `k3d-gitops-course` and its local Argo CD login.
- `REPO_URL` is your learner repository's HTTPS URL. The required exercise uses the public repository; no private credential is needed.

## 1. Move the Application into a restricted project

Apply the project template with your own repository URL:

```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/07/project.yaml | kubectl apply -f -
argocd app set gitops-web --project course
argocd app get gitops-web
```
**Expected:** `gitops-web` is in project `course` and still targets `gitops-demo`.

## 2. Test a forbidden destination

Try registering a separate Application for namespace `forbidden` without changing `gitops-web`:

```bash
argocd app create blocked-example --project course --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace forbidden
```

**Expected:** Creation is rejected or Argo CD reports an `InvalidSpecError`. Only if the test record was created, inspect it and delete it without cascading:

```bash
argocd app get blocked-example
argocd app delete blocked-example --cascade=false
```

Do not sync `blocked-example` or enable automation on it.

## Optional: Connect a disposable private repository

1. Create a separate disposable private GitHub repository in your own account and add a README.
2. In the local Argo CD UI, open **Settings → Repositories → Connect Repo**, choose HTTPS, and enter its URL, your GitHub username, and a short-lived fine-grained token with read-only **Contents** access to only that repository.
3. Confirm the connection succeeds. Do not export the credential.
4. Remove the connection in Argo CD and revoke the token in GitHub. The course Application continues to use the public learner repository.

## Checkpoint
Provide a sanitized project manifest, evidence of the allowed application and rejection message. Never submit credentials.
