---
title: "Automated synchronization and drift"
description: "Apply a Git change without starting a manual sync."
prev: {"text":"04. Declarative Application and Git changes","link":"/courses/argocd/beginner/session-04"}
next: {"text":"06. Rollback and recovery","link":"/courses/argocd/beginner/session-06"}
---

# 05. Automated synchronization and drift

<LessonMeta course="argocd" id="05" />

## Learning objectives

- Apply a Git change without starting a manual sync.
- Observe self-healing restore three replicas after a live-only scale change.
- Verify that auto-prune removes the disposable ConfigMap without deleting the site's ConfigMap.

## Concepts

- **Automated sync** applies eligible changes from Git without a manual sync.
- **Self-heal** corrects live-only changes that diverge from desired state.
- **Auto-prune** removes tracked resources no longer declared in Git. It deletes objects; test it only with the disposable ConfigMap.

![Automated sync applies Git changes. Its self-heal option corrects live-only edits, and its auto-prune option removes tracked resources deleted from Git.](/visuals/argocd-101/session-05.svg)

*In the lab, predict what each setting will do before changing replicas or removing the disposable ConfigMap.*

## Hands-on lab

Enable auto-sync, commit a new replica target, deliberately scale the live Deployment, and observe convergence. Remove the disposable ConfigMap from Git to observe pruning.

<LabFiles course="argocd" id="05" />

### Before you start

- Release 2 from [Session 04](/courses/argocd/beginner/session-04) is `Synced` and `Healthy` in `k3d-gitops-course`.
- `apps/demo/disposable.yaml` is still tracked in Git. This is the only manifest you will remove.

### 1. Enable automation and apply a Git change

Enable automated sync with self-heal and auto-prune on the lab Application:

```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
argocd app get gitops-web
```
Set `replicas: 3` in `apps/demo/deployment.yaml`, then commit and push:

```bash
git add apps/demo/deployment.yaml
git commit -m "scale: declare three replicas"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
```

**Expected:** The pushed revision syncs and the Deployment reaches three replicas without a manual sync. Confirm the synced revision has advanced before proceeding.

### 2. Introduce live drift and watch it heal

Change only the live replica count, not Git:

```bash
kubectl scale deployment/gitops-web -n gitops-demo --replicas=1
kubectl get deployment gitops-web -n gitops-demo -w
```

**Expected:** The Deployment returns to three replicas. Stop the watch with Ctrl+C.

### 3. Remove only the disposable ConfigMap

Remove the disposable manifest from Git and observe pruning:

```bash
git rm apps/demo/disposable.yaml
git commit -m "remove: retire disposable configmap"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
kubectl get configmap -n gitops-demo
```
**Expected:** `gitops-prune-me` is absent and `gitops-web-content` still exists. Do not reapply the old Application template; it does not declare automated sync.

## Evidence and reflection

### Verify your result

- Record the Git revision that set the Deployment to three replicas and confirm it synced without a manual operation.
- Observe the Deployment return to three replicas after you scale it to one in the cluster.
- Confirm `gitops-prune-me` is gone and `gitops-web-content` is still present.

### Reflect

Which change was made only in the cluster, and which deletion began in Git?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="05" />

<LessonComplete course="argocd" id="05" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
