---
title: "Multi-tenancy and onboarding"
description: "Authorize a preview namespace for one tenant through its project."
prev: {"text":"25. Secrets and software supply chain","link":"/courses/argocd/senior/session-25"}
next: {"text":"27. Governance and change control","link":"/courses/argocd/senior/session-27"}
---

# 26. Multi-tenancy and onboarding

<LessonMeta course="argocd" id="26" />

## Learning objectives

- Authorize a preview namespace for one tenant through its project.
- Generate and verify a preview Application with a fixed project and bounded inputs.
- Show that a forbidden destination is rejected without changing the other tenant.

## Concepts

- **Bound the template.** Generators multiply the effects of a template. Keep the project fixed and constrain destination inputs.
- **Separate actor and destination checks.** RBAC controls callers; the project controls allowed sources and destinations.
- **Plan isolation and deletion separately.** Workload preservation does not prevent Application deletion. Hard isolation may require separate instances or credentials.

## Hands-on lab

Add a preview namespace, explicitly authorize it, create a small ApplicationSet, and test a forbidden destination.

<LabFiles course="argocd" id="26" />

### Before you start

- Use the dedicated senior cluster with both tenant projects and your local Argo CD CLI connection.
- Set `REPO_URL` to your learner repository; the preview ApplicationSet reads its overlay from that repository.

### 1. Create the preview ApplicationSet

```bash
bash senior/scripts/check-context.sh
kubectl create namespace platform-a-preview
kubectl patch appproject team-a -n argocd --type merge --patch-file sessions/26/team-a-project-patch.yaml
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/26/preview-appset.yaml | kubectl apply -f -
kubectl get applicationsets,applications -n argocd
```
**Expected:** The ApplicationSet generates `team-a-preview`. Wait for the Application before continuing.

### 2. Sync preview and test the forbidden destination
```bash
argocd app sync team-a-preview
argocd app wait team-a-preview --health --sync --timeout 300
argocd app create forbidden-tenant --project team-a --repo "$REPO_URL" --revision main --path labs/argocd/senior/tenants/team-b --dest-server https://kubernetes.default.svc --dest-namespace platform-b
```
**Expected:** Preview becomes Synced and Healthy. The cross-tenant destination is refused or shows an `InvalidSpecError`. Never sync `forbidden-tenant`; delete it non-cascading if it exists.

### 3. Review the isolation trade-offs

Review the preview ApplicationSet's fixed project and strict template. The set preserves workloads on deletion; discuss create-update policy and the required controller override before choosing it for a real fleet. Compare separate repo, cluster and identity per team; the shared learner repository is a teaching simplification.

## Evidence and reflection

### Verify your result

- Record the preview Application's generated name, fixed project, destination, and health.
- Save the permitted project scope and the forbidden-destination refusal. Do not sync the rejected case.
- State the trade-off of using a shared learner repository in this lab.

### Reflect

What boundary could be lost if a tenant supplied the project name as an arbitrary generator parameter?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="26" />

<LessonComplete course="argocd" id="26" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
