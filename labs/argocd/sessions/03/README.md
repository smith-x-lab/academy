# Session 03: Deploy your first Application

**Goal:** Create an Application from a Git source; manually synchronize it; interpret the resource tree and status fields.

Start from the previous session. See the [root setup](../../README.md).

## Register and sync
Confirm your fork is public for this lab and contains the manifests on main. The lab's Git URL must be exported.
```bash
git push origin main
argocd app create gitops-web --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace gitops-demo --sync-option CreateNamespace=true
argocd app get gitops-web
argocd app diff gitops-web
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl get deploy,svc,pods -n gitops-demo
```
A diff may exit 1 when resources differ. Inspect UI before and after the sync. Run the following in another terminal and open http://localhost:8081/:
```bash
kubectl port-forward -n gitops-demo svc/gitops-web 8081:80
```
Expected: Release 1. Keep cluster and Application.

## Checkpoint
Provide before and after status, a working website screenshot and the source commit ID.
