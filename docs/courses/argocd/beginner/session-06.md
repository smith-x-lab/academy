---
title: "Rollback and recovery"
description: "Identify an image-pull failure using Kubernetes events."
prev: {"text":"05. Automated synchronization and drift","link":"/courses/argocd/beginner/session-05"}
next: {"text":"07. Repositories and AppProjects","link":"/courses/argocd/beginner/session-07"}
---

# 06. Rollback and recovery

<LessonMeta course="argocd" id="06" />

## Learning objectives

- Identify an image-pull failure using Kubernetes events.
- Use deployment history to roll back to a previously healthy revision with automated sync disabled.
- Revert the faulty Git commit and verify that the tracked revision syncs and becomes healthy.

## Concepts

- **Find the failure.** Git may declare an unavailable image. Pod events can show why new replicas cannot start, even if old replicas are still serving.
- **History rollback changes the cluster.** It applies a previously deployed revision but leaves the tracked branch on the faulty commit.
- **Git revert fixes desired state.** It creates an auditable correction that Argo CD can sync. Use manual sync for the rollback demonstration.

![A history rollback restores a prior revision in the cluster but leaves Git pointing at the bad commit. A Git revert creates a new fix commit that the cluster can sync to.](/visuals/argocd-101/session-06.svg)

*After the rollback, compare the live revision with the tracked branch. They only agree again after Git is corrected and synced.*

## Hands-on lab

Create a commit with a nonexistent image tag, observe failed rollout symptoms, inspect history, perform a temporary rollback and revert the bad commit.

<LabFiles course="argocd" id="06" />

### Before you start

- `gitops-web` is healthy after [Session 05](/courses/argocd/beginner/session-05). Use only `k3d-gitops-course` and its local Argo CD login.
- Use the same Bash terminal for the fault and revert steps so `BAD_COMMIT` stays available.

### 1. Record a healthy revision and disable automation

Switch to manual sync and record the history ID of the current healthy deployment:

```bash
argocd app set gitops-web --sync-policy none
argocd app history gitops-web
```
### 2. Introduce an image failure

In `apps/demo/deployment.yaml`, replace `nginx:1.28-alpine` with `nginx:course-nonexistent-tag`. Push the change, start a manual sync, and inspect Pod events:

```bash
git add apps/demo/deployment.yaml
git commit -m "test: introduce unavailable image"
git push origin main
BAD_COMMIT=$(git rev-parse HEAD)
argocd app get gitops-web --refresh
argocd app sync gitops-web --async
kubectl get pods -n gitops-demo
kubectl get events -n gitops-demo --sort-by=.lastTimestamp
argocd app get gitops-web
```
**Expected:** A new Pod reports an image-pull failure. Older replicas may still serve while the rollout is stuck. If the sync operation is still running, terminate it before rollback (`argocd app terminate-op gitops-web`).

### 3. Roll back the live deployment

Replace `HISTORY_ID` with the healthy ID you recorded:

```bash
argocd app rollback gitops-web HISTORY_ID
argocd app get gitops-web --refresh
```

**Expected:** Rollback reapplies the older configuration to the cluster, but `main` still contains the unavailable image. A live recovery does not fix the desired state in Git.

### 4. Revert the faulty Git change

Create and push a revert commit, then sync the corrected branch:

```bash
git revert --no-edit "$BAD_COMMIT"
git push origin main
argocd app get gitops-web --refresh
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
```
**Expected:** The Application is `Synced` and `Healthy` at the revert commit. Re-enable automated sync only after verification:
```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
```

## Evidence and reflection

### Verify your result

- Save an image-pull event and record the faulty commit and the healthy history ID you chose.
- After rollback, confirm that the branch still points to the faulty commit.
- Record the revert commit and verify the Application is `Synced` and `Healthy` before re-enabling automation.

### Reflect

Why is a healthy cluster immediately after a history rollback not proof that Git is fixed?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="06" />

<LessonComplete course="argocd" id="06" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
