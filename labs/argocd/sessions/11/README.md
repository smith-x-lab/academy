# Session 11: Advanced sync strategies

**Goal:** Configure bounded retries, automated reconciliation and approval-based pruning.

## Before you start

- Session 10's test configuration has been removed from the dev Application.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Enable the sync policy and deploy a protected ConfigMap

```bash
kubectl patch application gitops-web-dev -n argocd --type merge --patch-file sessions/11/policy-patch.yaml
cp sessions/11/prune-demo.yaml intermediate/overlays/dev/protected-demo.yaml
cd intermediate/overlays/dev
# Add an item to the resources list in kustomization.yaml: protected-demo.yaml
cd ../../..
kubectl kustomize intermediate/overlays/dev
git add intermediate/overlays/dev
git commit -m "lab: add protected configmap"
git push origin main
argocd app get gitops-web-dev --refresh
argocd app wait gitops-web-dev --health --sync --timeout 300
kubectl get cm protected-demo -n mid-dev
```
**Expected:** `protected-demo` is present in `mid-dev`.

## 2. Request pruning and approve only the lab deletion

Remove the resource entry in `kustomization.yaml` and delete `protected-demo.yaml`. Commit, push, and refresh before checking the live ConfigMap:
```bash
git add -A intermediate/overlays/dev
git commit -m "lab: request protected configmap removal"
git push origin main
argocd app get gitops-web-dev --refresh
kubectl get configmap protected-demo -n mid-dev
```

**Expected:** The ConfigMap still exists and the deletion needs approval. Confirm both before approving only this lab deletion:

```bash
kubectl annotate application gitops-web-dev -n argocd "argocd.argoproj.io/deletion-approved=$(date -u +%Y-%m-%dT%H:%M:%SZ)" --overwrite
```
If auto-sync is not pending, explicitly sync with prune after reviewing the diff.

**Expected:** The ConfigMap is absent after the approved prune.

## 3. Clear the approval and restore manual sync

Remove the approval annotation. Disable auto-sync for the next hook exercise with `argocd app set gitops-web-dev --sync-policy none`.

## Checkpoint
Submit the sync-policy YAML, proof the ConfigMap remains pending approval and proof it was removed after approval.
