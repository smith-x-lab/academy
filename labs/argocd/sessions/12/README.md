# Session 12: Hooks, waves and health checks

**Goal:** Order deployments using hook phases and waves; test a health-check function without applying a CRD.

## Before you start

- Auto-sync is disabled for the dev Application after Session 11.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Add rollout hooks and sync the dev overlay

Copy preflight.yaml, verify.yaml and wave-patch.yaml from sessions/12 to intermediate/overlays/dev. Add both Job files to the resources list and wave-patch.yaml to patches (use the same path syntax as release.yaml).
```bash
kubectl kustomize intermediate/overlays/dev
git add intermediate/overlays/dev
git commit -m "lab: add rollout gates"
git push origin main
argocd app get gitops-web-dev --refresh
argocd app sync gitops-web-dev
argocd app wait gitops-web-dev --health --sync --timeout 300
argocd app history gitops-web-dev
```
In another terminal, start `kubectl get jobs -n mid-dev -w`, then repeat the sync.

**Expected:** The hooks run again and successful Jobs are intentionally cleaned up.

## 2. Compare health results offline
Test the Lua check against a fixture offline (do not install the example custom resource):
```bash
argocd admin settings resource-overrides health sessions/12/health-fixture.yaml --argocd-cm-path sessions/12/health-cm.yaml
```
Change the local fixture's ready value to false to compare output, then restore it. No cluster-wide custom health config is needed.

## 3. Remove the lab hooks before proceeding

Remove the two Job files and wave patch entries from the dev overlay, commit/push and sync before later lessons.

## Checkpoint
Submit hook history, wave annotations and the custom health test result or reason for unavailable CLI.
