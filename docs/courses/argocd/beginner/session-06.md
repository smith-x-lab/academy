---
title: "Rollback and recovery"
description: "Interpret deployment history; distinguish a temporary rollback from a Git revert; recover from an image failure."
prev: {"text":"05. Automated synchronization and drift","link":"/courses/argocd/beginner/session-05"}
next: {"text":"07. Repositories and AppProjects","link":"/courses/argocd/beginner/session-07"}
---

# 06. Rollback and recovery

<LessonMeta course="argocd" id="06" />

## Learning objectives

Interpret deployment history; distinguish a temporary rollback from a Git revert; recover from an image failure.

## Concepts

GitOps can deploy an incorrect configuration just as reliably as a correct one. Deployment history identifies previously applied revisions; Kubernetes events reveal workload failures. A temporary history rollback moves the cluster to a prior revision, but the tracked branch still points at the faulty change. Reverting the offending commit creates an auditable desired-state correction. In this beginner lab use manual sync when demonstrating a history rollback; then fix Git permanently.

![A history rollback restores a prior revision in the cluster but leaves Git pointing at the bad commit. A Git revert creates a new fix commit that the cluster can sync to.](/visuals/argocd-101/session-06.svg)

*After the rollback, compare the live revision with the tracked branch. They only agree again after Git is corrected and synced.*

## Hands-on lab

Create a commit with a nonexistent image tag, observe failed rollout symptoms, inspect history, perform a temporary rollback and revert the bad commit.

<LabFiles course="argocd" id="06" />

Start from the previous session. See the [root setup](/courses/argocd/setup).

### Break and recover
Disable auto-sync for the history exercise:
```bash
argocd app set gitops-web --sync-policy none
argocd app history gitops-web
```
Record the ID of a healthy current deployment. Modify apps/demo/deployment.yaml: replace nginx:1.28-alpine with nginx:course-nonexistent-tag.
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
Wait for an image pull failure; a rolling update may keep older replicas serving. If the operation is still running, terminate it before rollback (`argocd app terminate-op gitops-web`).
Use the healthy ID recorded earlier (replace HISTORY_ID):
```bash
argocd app rollback gitops-web HISTORY_ID
argocd app get gitops-web --refresh
git revert --no-edit "$BAD_COMMIT"
git push origin main
argocd app get gitops-web --refresh
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
```
Expected: healthy/synced after Git revert. Re-enable automated sync only after verification:
```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
```

## Evidence and reflection

Submit the faulty and revert commit IDs, one diagnostic event and recovered health and sync status.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="06" />

<LessonComplete course="argocd" id="06" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
