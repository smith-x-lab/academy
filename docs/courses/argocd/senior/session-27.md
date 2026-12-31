---
title: "Governance and change control"
description: "Protect critical resources and enforce a scoped change freeze with a documented exception process."
prev: {"text":"26. Multi-tenancy and onboarding","link":"/courses/argocd/senior/session-26"}
next: {"text":"28. Observability, SLOs and cost","link":"/courses/argocd/senior/session-28"}
---

# 27. Governance and change control

<LessonMeta course="argocd" id="27" />

## Learning objectives

Protect critical resources and enforce a scoped change freeze with a documented exception process.

## Concepts

Deployment governance combines prevention, approval and recovery. Automated pruning can be useful for ordinary objects but risky for durable data. A deny window restricts timing; it cannot replace approval. Emergency procedures should establish incident ownership, short-lived authorization, documented exceptions and post-incident reconciliation. Never perform a destructive test against actual stateful resources.

## Hands-on lab

Protect a harmless ConfigMap, test a scoped freeze on team B and document a break-glass tabletop without bypassing policy.

<LabFiles course="argocd" id="27" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

Copy protected-configmap.yaml into senior/tenants/team-a, add it to resources in kustomization.yaml, render and commit/push. Then:
```bash
bash senior/scripts/check-context.sh
argocd app get team-a-web --refresh
argocd app sync team-a-web
argocd app wait team-a-web --health --sync --timeout 300
kubectl get configmap critical-example -n platform-a
```
Remove only the ConfigMap source and kustomization resource entry. Commit/push and refresh. Inspect diff and explicitly sync with --prune. Ignore a pending prune / OutOfSync state while the resource is protected; verify it still exists. Since it is a dummy, restore the file and entry in Git, sync, then remove the annotations from the Git file and sync again before removing it from Git with prune enabled. Never use this sequence on critical real data.
Apply a team-B freeze:
```bash
kubectl patch appproject team-b -n argocd --type merge --patch-file sessions/27/deny-window.yaml
argocd proj windows list team-b
argocd app sync team-b-web
```
Expected denial during the window (verify its active status). The repeating hourly window is lab-only. Remove by patch:
```bash
kubectl patch appproject team-b -n argocd --type merge -p '{"spec":{"syncWindows":null}}'
argocd app sync team-b-web
```
Tabletop an emergency fix: who approves, how a scoped role is granted and revoked, what is logged, how Git is reconciled. Do not bypass production controls.

## Evidence and reflection

Submit protected resource evidence, freeze denial, release record and emergency change workflow.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="27" />

<LessonComplete course="argocd" id="27" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
