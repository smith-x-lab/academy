# Session 03: Deploy your first Application

**Goal:** Create an Application from a Git source; manually synchronize it; interpret the resource tree and status fields.

## Before you start

- Argo CD is running in `k3d-gitops-course`. Keep the `localhost:8080` port-forward and CLI login from [Session 02](../02/README.md).
- The public SHA-1 learner repository from the [course setup](../../README.md) has the demo manifests on `main`. Export its HTTPS URL as `REPO_URL`.

## 1. Register the Application

Confirm both contexts, push `main`, and register the source and destination:

```bash
test "$(kubectl config current-context)" = k3d-gitops-course || { echo 'Select k3d-gitops-course first.' >&2; exit 1; }
argocd context
git ls-remote --exit-code "$REPO_URL" refs/heads/main
git push origin main
argocd app create gitops-web --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace gitops-demo --sync-option CreateNamespace=true
argocd app get gitops-web
argocd app diff gitops-web
```

**Expected:** The Application appears in Argo CD, but it has not deployed the workload yet. `argocd app diff` may exit with status 1 when it finds differences; that alone does not indicate an error.

## 2. Sync and inspect the resource tree

```bash
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl --context k3d-gitops-course get deploy,svc,pods -n gitops-demo
```

**Expected:** The Application becomes `Synced` and `Healthy`. Find the Deployment, Service, and Pods in the UI and terminal output.

## 3. Open the demo website

In another terminal, forward the demo Service and open http://localhost:8081/:

```bash
kubectl --context k3d-gitops-course port-forward -n gitops-demo svc/gitops-web 8081:80
```
**Expected:** The website shows **Release 1**. Keep the cluster and Application for the next lesson.

## If the source cannot be rendered

If Argo CD cannot compare or generate manifests and reports a repository fetch error, check the repo-server logs and distinguish an invalid URL or branch from a Git object-format mismatch:

```bash
kubectl --context k3d-gitops-course logs -n argocd deployment/argocd-repo-server --tail=60
git rev-parse --show-object-format
```

Use the learner-repository setup in the [root setup](../../README.md) before retrying. Do not submit unsanitized logs.

## Checkpoint
Provide before and after status, a working website screenshot and the source commit ID.
