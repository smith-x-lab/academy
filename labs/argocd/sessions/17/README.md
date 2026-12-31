# Session 17: Change control and promotion

**Goal:** Apply a production sync window; promote one approved change across dev, stage and prod.

## Before you start

- The dev, stage and prod Applications are available, and the Session 16 dummy Secret reference has been removed.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Promote the release from dev to stage

Edit the dev release.yaml to replace Release 1 with Release 2. Commit, push, refresh, sync and verify dev. Stage promotion: copy only the release text change to stage/release.yaml (retain environment-specific text), commit/push, refresh and sync stage.

## 2. Review the prod change and test the deny window

Use a PR for production; merge after review. Before merging production, apply the test deny window:
```bash
kubectl patch appproject course-mid -n argocd --type merge --patch-file sessions/17/window-patch.yaml
argocd proj windows list course-mid
```
Change prod release.yaml to Release 2, commit via PR, merge, pull main. Refresh prod and attempt manual sync:
```bash
argocd app get gitops-web-prod --refresh
argocd app sync gitops-web-prod
```
**Expected:** The active deny window blocks manual sync. Verify the active window in the UI.

## 3. Remove the test window and verify the release

After documenting denial, remove only the lab window:
```bash
kubectl patch appproject course-mid -n argocd --type merge -p '{"spec":{"syncWindows":null}}'
argocd app sync gitops-web-prod
argocd app wait gitops-web-prod --health --sync --timeout 300
```
For each environment use a local port-forward to the service and inspect the page; allow time for mounted ConfigMap refresh. Preserve distinct replica counts.

**Expected:** Each environment serves Release 2 with its own environment label and retains its replica count.

## Checkpoint
Provide commits for each environment, blocked sync evidence and final verification.
