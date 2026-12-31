---
title: "Governance and change control"
description: "Verify that a prune guard protects a disposable ConfigMap."
prev: {"text":"26. Multi-tenancy and onboarding","link":"/courses/argocd/senior/session-26"}
next: {"text":"28. Observability, SLOs and cost","link":"/courses/argocd/senior/session-28"}
---

# 27. Governance and change control

<LessonMeta course="argocd" id="27" />

## Learning objectives

- Verify that a prune guard protects a disposable ConfigMap.
- Demonstrate a team B sync freeze and restore normal delivery afterward.
- Document a break-glass process without bypassing policy in the lab.

## Concepts

- **Protect deletion.** Pruning can help with ordinary objects and endanger durable data. Test only on a disposable resource.
- **Scope a freeze.** A deny window controls timing; it cannot replace change approval.
- **Plan break-glass access.** Specify incident ownership, short-lived authorization, exception records, and reconciliation. This part is a tabletop.

## Hands-on lab

Protect a harmless ConfigMap, test a scoped freeze on team B and document a break-glass tabletop without bypassing policy.

<LabFiles course="argocd" id="27" />

### Before you start

- Use your learner repository and the dedicated senior cluster with `team-a-web` and `team-b-web` available.
- Use only the supplied dummy ConfigMap to test protected pruning. Never repeat this sequence on critical real data.

### 1. Deploy and test the protected ConfigMap

Copy protected-configmap.yaml into senior/tenants/team-a, add it to resources in kustomization.yaml, render and commit/push. Then:
```bash
bash senior/scripts/check-context.sh
argocd app get team-a-web --refresh
argocd app sync team-a-web
argocd app wait team-a-web --health --sync --timeout 300
kubectl get configmap critical-example -n platform-a
```
**Expected:** `critical-example` exists in `platform-a` after the initial sync.

Remove only the ConfigMap source and kustomization resource entry. Commit/push and refresh. Inspect diff and explicitly sync with --prune.

**Expected:** While protected, the ConfigMap still exists even if Argo CD shows pending prune or `OutOfSync`.

Since it is a dummy, restore the file and entry in Git, sync, then remove the annotations from the Git file and sync again before removing it from Git with prune enabled. Never use this sequence on critical real data.

### 2. Apply and remove the team-B freeze

Apply a team-B freeze:
```bash
kubectl patch appproject team-b -n argocd --type merge --patch-file sessions/27/deny-window.yaml
argocd proj windows list team-b
argocd app sync team-b-web
```
**Expected:** The sync is denied during the active window. Verify the window is active; the repeating hourly window is lab-only. Remove by patch:
```bash
kubectl patch appproject team-b -n argocd --type merge -p '{"spec":{"syncWindows":null}}'
argocd app sync team-b-web
```
**Expected:** The freeze no longer blocks the sync.

### 3. Tabletop an emergency change

Tabletop an emergency fix: who approves, how a scoped role is granted and revoked, what is logged, how Git is reconciled. Do not bypass production controls.

## Evidence and reflection

### Verify your result

- Show the dummy ConfigMap survived protected prune and record its controlled cleanup.
- Record the active team B freeze and refusal, then confirm the lab window is removed.
- Document who authorizes an exception and how normal policy is restored.

### Reflect

Which different risks do deletion protection and a sync freeze address?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="27" />

<LessonComplete course="argocd" id="27" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
