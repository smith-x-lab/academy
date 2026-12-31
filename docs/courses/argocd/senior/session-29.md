---
title: "Upgrades and migrations"
description: "Rehearse a safe installation change and adopt an existing workload without prune."
prev: {"text":"28. Observability, SLOs and cost","link":"/courses/argocd/senior/session-28"}
next: {"text":"30. Disaster recovery and incident response","link":"/courses/argocd/senior/session-30"}
---

# 29. Upgrades and migrations

<LessonMeta course="argocd" id="29" />

## Learning objectives

Rehearse a safe installation change and adopt an existing workload without prune.

## Concepts

Treat deployment control-plane upgrades as high-impact changes. Read every intervening upgrade guide; compare signed releases and maintain customizations declaratively. A dry-run detects some admission issues but is not a real upgrade. Adoption should start with observation and review, not immediate pruning. A successful migration is measured by ownership, correct reconciliation and preserved services.

## Hands-on lab

Dry-run the pinned install manifest and adopt an existing unmanaged web app manually into a separate project. Write a staged upgrade record.

<LabFiles course="argocd" id="29" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
bash senior/scripts/check-context.sh
kubectl apply --server-side --force-conflicts --dry-run=server -n argocd -f "https://raw.githubusercontent.com/argoproj/argo-cd/v3.5.12/manifests/install.yaml"
```
This rehearses admission of the current pinned manifest, not a newer release or a true upgrade. Read version-specific upgrade guides and complete upgrade-checklist.md. Optionally instructor may select a verified supported target and rehearse separately.
Adopt an existing app:
```bash
kubectl create namespace platform-adopt
kubectl apply -k senior/tenants/adoption
kubectl rollout status deployment/gitops-web -n platform-adopt --timeout=180s
for kind in project application; do
 sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" "sessions/29/adoption-$kind.yaml" | kubectl apply -f -
done
argocd app get adoption-web --refresh
argocd app diff adoption-web
argocd app sync adoption-web
argocd app wait adoption-web --health --sync --timeout 300
kubectl get deployment gitops-web -n platform-adopt -o yaml
```
Inspect tracking annotation and document ownership. Prune was not enabled. Keep this app for recovery or delete non-cascading plus its separate namespace before backup, documenting choice.

## Evidence and reflection

Submit dry-run output, tracking evidence, adoption diff and upgrade/rollback checklist.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="29" />

<LessonComplete course="argocd" id="29" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
