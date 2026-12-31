---
title: "Observability, performance and maintenance"
description: "Inspect Argo CD metrics and diagnose a bad source path from comparison evidence."
prev: {"text":"18. CI/CD integration","link":"/courses/argocd/intermediate/session-18"}
next: {"text":"20. Final project: multi-environment GitOps platform","link":"/courses/argocd/intermediate/session-20"}
---

# 19. Observability, performance and maintenance

<LessonMeta course="argocd" id="19" />

## Learning objectives

- Inspect Argo CD metrics and diagnose a bad source path from comparison evidence.
- Restore the development Application to a healthy, synced state.
- Outline a staged upgrade and recovery plan that protects lab exports.

## Concepts

- **Locate the failing stage.** Fetch and render, comparison, sync, and workload health have different evidence.
- **Measure before tuning.** Check queue pressure, reconcile latency, repo-server load, and cluster-cache footprint before changing concurrency.
- **Plan maintenance safely.** Review release notes, use a matching CLI, protect and test backups, and define staged validation. An export can contain credentials.

## Hands-on lab

Inspect metrics and logs, diagnose an invalid path, and prepare an upgrade runbook. Optionally practice a private export on the disposable cluster.

<LabFiles course="argocd" id="19" />

### Before you start

- `gitops-web-dev` uses manual sync, and the Session 09 Argo CD connection is available.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Inspect logs and sample metrics

```bash
kubectl logs -n argocd deploy/argocd-repo-server --tail=40
kubectl logs -n argocd statefulset/argocd-application-controller --tail=40
argocd app list
kubectl get svc -n argocd
```
In a separate terminal: `kubectl port-forward -n argocd svc/argocd-metrics 8082:8082`. Then inspect a few metric samples:
```bash
curl -fsS localhost:8082/metrics | grep '^argocd_app_info' | head
```
### 2. Diagnose a bad path and restore the dev Application

On the manually managed dev app introduce a bad path, inspect the rejection or comparison condition, restore the correct path, hard refresh and wait for health/sync:
```bash
argocd app set gitops-web-dev --path labs/argocd/intermediate/overlays/missing
argocd app get gitops-web-dev --refresh
argocd app set gitops-web-dev --path labs/argocd/intermediate/overlays/dev
argocd app get gitops-web-dev --hard-refresh
argocd app wait gitops-web-dev --health --sync --timeout 300
```
**Expected:** The bad path is rejected or reported as a comparison condition; after restoring the correct path, dev returns to synced and healthy.

### 3. Plan maintenance and optionally practice a backup

Optional backup on disposable cluster only; keep outside repo, private permissions:
```bash
umask 077
BACKUP_PATH=$(mktemp)
argocd admin export -n argocd > "$BACKUP_PATH"
test -s "$BACKUP_PATH" && echo "Backup produced (not submitted)"
rm -f "$BACKUP_PATH"
argocd admin settings validate -n argocd
```
Read the current upgrade guide for your chosen target; do not actually upgrade without an instructor-tested target and restore plan. Propose alert thresholds, notification recipients, scaling metrics and staged upgrade checks.

## Evidence and reflection

### Verify your result

- Save non-sensitive metrics and log or condition evidence of the bad path. Confirm the corrected Application is `Synced` and `Healthy`.
- Provide an upgrade and recovery runbook. If you practiced the private export, record that it was non-empty without sharing the backup.

### Reflect

Why would increasing render concurrency not fix an incorrect source path?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="19" />

<LessonComplete course="argocd" id="19" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
