# Session 05: Automated synchronization and drift

**Goal:** Enable automated sync; demonstrate self-healing; distinguish pruning from synchronization.

## Before you start

- Release 2 from [Session 04](../04/README.md) is `Synced` and `Healthy` in `k3d-gitops-course`.
- `apps/demo/disposable.yaml` is still tracked in Git. This is the only manifest you will remove.

## 1. Enable automation and apply a Git change

Enable automated sync with self-heal and auto-prune on the lab Application:

```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
argocd app get gitops-web
```
Set `replicas: 3` in `apps/demo/deployment.yaml`, then commit and push:

```bash
git add apps/demo/deployment.yaml
git commit -m "scale: declare three replicas"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
```

**Expected:** The pushed revision syncs and the Deployment reaches three replicas without a manual sync. Confirm the synced revision has advanced before proceeding.

## 2. Introduce live drift and watch it heal

Change only the live replica count, not Git:

```bash
kubectl scale deployment/gitops-web -n gitops-demo --replicas=1
kubectl get deployment gitops-web -n gitops-demo -w
```

**Expected:** The Deployment returns to three replicas. Stop the watch with Ctrl+C.

## 3. Remove only the disposable ConfigMap

Remove the disposable manifest from Git and observe pruning:

```bash
git rm apps/demo/disposable.yaml
git commit -m "remove: retire disposable configmap"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
kubectl get configmap -n gitops-demo
```
**Expected:** `gitops-prune-me` is absent and `gitops-web-content` still exists. Do not reapply the old Application template; it does not declare automated sync.

## Checkpoint
Submit the Git revision, evidence of replica recovery, and verification that only the disposable ConfigMap was removed.
