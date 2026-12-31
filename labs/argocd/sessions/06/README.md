# Session 06: Rollback and recovery

**Goal:** Interpret deployment history; distinguish a temporary rollback from a Git revert; recover from an image failure.

## Before you start

- `gitops-web` is healthy after [Session 05](../05/README.md). Use only `k3d-gitops-course` and its local Argo CD login.
- Use the same Bash terminal for the fault and revert steps so `BAD_COMMIT` stays available.

## 1. Record a healthy revision and disable automation

Switch to manual sync and record the history ID of the current healthy deployment:

```bash
argocd app set gitops-web --sync-policy none
argocd app history gitops-web
```
## 2. Introduce an image failure

In `apps/demo/deployment.yaml`, replace `nginx:1.28-alpine` with `nginx:course-nonexistent-tag`. Push the change, start a manual sync, and inspect Pod events:

```bash
git add apps/demo/deployment.yaml
git commit -m "test: introduce unavailable image"
git push origin main
BAD_COMMIT=$(git rev-parse HEAD)
argocd app get gitops-web --refresh
argocd app sync gitops-web --async
kubectl get pods -n gitops-demo
kubectl get events -n gitops-demo --sort-by=.lastTimestamp
argocd app get gitops-web
```
**Expected:** A new Pod reports an image-pull failure. Older replicas may still serve while the rollout is stuck. If the sync operation is still running, terminate it before rollback (`argocd app terminate-op gitops-web`).

## 3. Roll back the live deployment

Replace `HISTORY_ID` with the healthy ID you recorded:

```bash
argocd app rollback gitops-web HISTORY_ID
argocd app get gitops-web --refresh
```

**Expected:** Rollback reapplies the older configuration to the cluster, but `main` still contains the unavailable image. A live recovery does not fix the desired state in Git.

## 4. Revert the faulty Git change

Create and push a revert commit, then sync the corrected branch:

```bash
git revert --no-edit "$BAD_COMMIT"
git push origin main
argocd app get gitops-web --refresh
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
```
**Expected:** The Application is `Synced` and `Healthy` at the revert commit. Re-enable automated sync only after verification:
```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
```

## Checkpoint
Submit the faulty and revert commit IDs, one diagnostic event and recovered health and sync status.
