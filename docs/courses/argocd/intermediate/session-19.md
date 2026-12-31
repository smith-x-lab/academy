---
title: "Observability, performance and maintenance"
description: "Inspect component logs and metrics; formulate a safe upgrade and backup plan."
prev: {"text":"18. CI/CD integration","link":"/courses/argocd/intermediate/session-18"}
next: {"text":"20. Final project: multi-environment GitOps platform","link":"/courses/argocd/intermediate/session-20"}
---

# 19. Observability, performance and maintenance

<LessonMeta course="argocd" id="19" />

## Learning objectives

Inspect component logs and metrics; formulate a safe upgrade and backup plan.

## Concepts

Start from the failing stage: Git fetching and rendering, comparison, sync or workload health. Review queue pressure, reconciliation latency, repository-server saturation and cluster-cache footprint before increasing concurrency. Metrics and notifications help identify systematic problems. Upgrades need release notes, tested backups, protected secret handling, a matching CLI and a staged validation plan. A backup can contain sensitive credentials; never upload it as learning evidence.

## Hands-on lab

Inspect metrics and logs, diagnose an invalid path or render failure, create a private backup and prepare an upgrade runbook.

<LabFiles course="argocd" id="19" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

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
On the manually managed dev app introduce a bad path, inspect the rejection or comparison condition, restore the correct path, hard refresh and wait for health/sync:
```bash
argocd app set gitops-web-dev --path labs/argocd/intermediate/overlays/missing
argocd app get gitops-web-dev --refresh
argocd app set gitops-web-dev --path labs/argocd/intermediate/overlays/dev
argocd app get gitops-web-dev --hard-refresh
argocd app wait gitops-web-dev --health --sync --timeout 300
```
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

Submit non-sensitive metrics observations, log excerpts, a recovery explanation and a runbook; do not submit the backup.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="19" />

<LessonComplete course="argocd" id="19" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
