# Session 03: Deploy your first Application

**Goal:** Create an Application from a Git source; manually synchronize it; interpret the resource tree and status fields.

Start from the previous session. See the [root setup](../../README.md).

## Register and sync
Confirm your learner repository is public for this lab and contains the manifests on `main`. The lab's Git URL must be exported. Check the contexts before creating the Application: Kubernetes must be `k3d-gitops-course`, and Argo CD must be the `localhost:8080` login from Session 02.
```bash
test "$(kubectl config current-context)" = k3d-gitops-course || { echo 'Select k3d-gitops-course first.' >&2; exit 1; }
argocd context
git ls-remote --exit-code "$REPO_URL" refs/heads/main
git push origin main
argocd app create gitops-web --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace gitops-demo --sync-option CreateNamespace=true
argocd app get gitops-web
argocd app diff gitops-web
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl --context k3d-gitops-course get deploy,svc,pods -n gitops-demo
```
A diff may exit 1 when resources differ. Inspect UI before and after the sync. Run the following in another terminal and open http://localhost:8081/:
```bash
kubectl --context k3d-gitops-course port-forward -n gitops-demo svc/gitops-web 8081:80
```
Expected: Release 1. Keep cluster and Application.

If Argo CD cannot compare or generate manifests and reports a repository fetch error, check the repo-server logs and distinguish an invalid URL or branch from a Git object-format mismatch:

```bash
kubectl --context k3d-gitops-course logs -n argocd deployment/argocd-repo-server --tail=60
git rev-parse --show-object-format
```

Use the learner-repository setup in the [root setup](../../README.md) before retrying. Do not submit unsanitized logs.

## Checkpoint
Provide before and after status, a working website screenshot and the source commit ID.
