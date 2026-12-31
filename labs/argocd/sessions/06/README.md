# Session 06: Rollback and recovery

**Goal:** Interpret deployment history; distinguish a temporary rollback from a Git revert; recover from an image failure.

Start from the previous session. See the [root setup](../../README.md).

## Break and recover
Disable auto-sync for the history exercise:
```bash
argocd app set gitops-web --sync-policy none
argocd app history gitops-web
```
Record the ID of a healthy current deployment. Modify apps/demo/deployment.yaml: replace nginx:1.28-alpine with nginx:course-nonexistent-tag.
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
Wait for an image pull failure; a rolling update may keep older replicas serving. If the operation is still running, terminate it before rollback (`argocd app terminate-op gitops-web`).
Use the healthy ID recorded earlier (replace HISTORY_ID):
```bash
argocd app rollback gitops-web HISTORY_ID
argocd app get gitops-web --refresh
git revert --no-edit "$BAD_COMMIT"
git push origin main
argocd app get gitops-web --refresh
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
```
Expected: healthy/synced after Git revert. Re-enable automated sync only after verification:
```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
```

## Checkpoint
Submit the faulty and revert commit IDs, one diagnostic event and recovered health and sync status.
