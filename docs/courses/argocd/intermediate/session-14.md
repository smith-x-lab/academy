---
title: "ApplicationSets and app-of-apps"
description: "Generate staging and production Applications with a list generator."
prev: {"text":"13. Sources and manifest rendering","link":"/courses/argocd/intermediate/session-13"}
next: {"text":"15. Projects, RBAC and access control","link":"/courses/argocd/intermediate/session-15"}
---

# 14. ApplicationSets and app-of-apps

<LessonMeta course="argocd" id="14" />

## Learning objectives

- Generate staging and production Applications with a list generator.
- Verify each generated Application's overlay, namespace, and replica count.
- Distinguish generated Applications from hand-maintained Applications and app-of-apps bootstrap.

## Concepts

- **Edit the generator or template.** Parameters define child names, paths, and destinations. Strict templates catch missing inputs; direct edits to a generated child are not the source of truth.
- **App-of-apps is a separate pattern.** A curated root can bootstrap child Applications and may have broad privileges.
- **Deletion has two layers.** Removing a generator entry can remove an Application. Preserving workloads does not preserve the Application itself.

## Hands-on lab

Generate staging and production Applications from the overlays; manually synchronize both, inspect their namespace and replica count.

<LabFiles course="argocd" id="14" />

### Before you start

- The `course-mid` project and `mid-stage` and `mid-prod` namespaces from Session 09 exist.
- Set `REPO_URL` to your learner repository and verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Generate stage and prod Applications

```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/14/applicationset.yaml | kubectl apply -f -
kubectl get applicationsets,applications -n argocd
```
**Expected:** `gitops-web-stage` and `gitops-web-prod` appear. Wait for both records before proceeding. They are manual sync apps by design.

### 2. Sync both environments and verify replicas
```bash
for env in stage prod; do
 argocd app sync "gitops-web-$env"
 argocd app wait "gitops-web-$env" --health --sync --timeout 300
 kubectl get deployments -n "mid-$env"
done
```
**Expected:** Stage has 2 replicas and prod has 3.

### 3. Compare generators and sketch a bootstrap design

Read the two parameters and strict template option. Explain why stage/prod do not manage dev. Compare list, Git-directory and cluster generators; sketch where a privileged bootstrap root Application could create the AppProject and ApplicationSet. The supplied project and ApplicationSet are applied directly, not by a root app. No deletion exercise on the active set; read create-update policy and controller override prerequisites before enabling it.

## Evidence and reflection

### Verify your result

- Record the ApplicationSet, staging and production Application names, namespaces, and ready replica counts.
- Confirm development remains separately managed.

### Reflect

If you removed a generator entry, what would preserve its workload but not its child Application?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="14" />

<LessonComplete course="argocd" id="14" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
