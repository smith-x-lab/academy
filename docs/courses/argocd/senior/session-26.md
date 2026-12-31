---
title: "Multi-tenancy and onboarding"
description: "Extend one tenant with a bounded ApplicationSet while protecting other tenants."
prev: {"text":"25. Secrets and software supply chain","link":"/courses/argocd/senior/session-25"}
next: {"text":"27. Governance and change control","link":"/courses/argocd/senior/session-27"}
---

# 26. Multi-tenancy and onboarding

<LessonMeta course="argocd" id="26" />

## Learning objectives

Extend one tenant with a bounded ApplicationSet while protecting other tenants.

## Concepts

A team project restricts destinations and sources, and RBAC controls callers. Generator templates multiply privileges, so keep projects fixed and inputs bounded. Avoid letting a tenant supply an arbitrary project or resource destination. Workload preservation after Application deletion is different from preventing Application deletion. Hard isolation may require separate instances and credentials; the lab uses a shared public fork.

## Hands-on lab

Add a preview namespace, explicitly authorize it, create a small ApplicationSet, and test a forbidden destination.

<LabFiles course="argocd" id="26" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
bash senior/scripts/check-context.sh
kubectl create namespace platform-a-preview
kubectl patch appproject team-a -n argocd --type merge --patch-file sessions/26/team-a-project-patch.yaml
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/26/preview-appset.yaml | kubectl apply -f -
kubectl get applicationsets,applications -n argocd
```
Wait for team-a-preview Application, then:
```bash
argocd app sync team-a-preview
argocd app wait team-a-preview --health --sync --timeout 300
argocd app create forbidden-tenant --project team-a --repo "$REPO_URL" --revision main --path labs/argocd/senior/tenants/team-b --dest-server https://kubernetes.default.svc --dest-namespace platform-b
```
Expected refusal or InvalidSpecError. Never sync forbidden-tenant; delete non-cascading if it exists. Review preview AppSet's fixed project and strict template. The set preserves workloads on deletion; discuss create-update policy and required controller override before choosing it for a real fleet. Compare separate repo, cluster and identity per team; the same fork is a teaching simplification.

## Evidence and reflection

Submit generator output, project scope, negative case and isolation trade-off.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="26" />

<LessonComplete course="argocd" id="26" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
