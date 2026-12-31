---
title: "Change control and promotion"
description: "Promote the same content change through development, staging, and production."
prev: {"text":"16. Secrets and source integrity","link":"/courses/argocd/intermediate/session-16"}
next: {"text":"18. CI/CD integration","link":"/courses/argocd/intermediate/session-18"}
---

# 17. Change control and promotion

<LessonMeta course="argocd" id="17" />

## Learning objectives

- Promote the same content change through development, staging, and production.
- Demonstrate that an active production deny window blocks manual sync.
- Remove the lab window and verify the approved production release.

## Concepts

- **Promote through Git.** Change the next environment's desired state instead of copying live objects. Require review on important branches.
- **Use a window for timing.** A deny window can block an approved revision. An emergency override needs an explicit policy and audit trail.
- **Know the lab boundary.** The namespaces simulate environments; they are not a production isolation design.

## Hands-on lab

Promote a content release one environment at a time, demonstrate production deny window, remove the lab window and verify the approved release.

<LabFiles course="argocd" id="17" />

### Before you start

- The dev, stage and prod Applications are available, and the Session 16 dummy Secret reference has been removed.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Promote the release from dev to stage

Edit the dev release.yaml to replace Release 1 with Release 2. Commit, push, refresh, sync and verify dev. Stage promotion: copy only the release text change to stage/release.yaml (retain environment-specific text), commit/push, refresh and sync stage.

### 2. Review the prod change and test the deny window

Use a PR for production; merge after review. Before merging production, apply the test deny window:
```bash
kubectl patch appproject course-mid -n argocd --type merge --patch-file sessions/17/window-patch.yaml
argocd proj windows list course-mid
```
Change prod release.yaml to Release 2, commit via PR, merge, pull main. Refresh prod and attempt manual sync:
```bash
argocd app get gitops-web-prod --refresh
argocd app sync gitops-web-prod
```
**Expected:** The active deny window blocks manual sync. Verify the active window in the UI.

### 3. Remove the test window and verify the release

After documenting denial, remove only the lab window:
```bash
kubectl patch appproject course-mid -n argocd --type merge -p '{"spec":{"syncWindows":null}}'
argocd app sync gitops-web-prod
argocd app wait gitops-web-prod --health --sync --timeout 300
```
For each environment use a local port-forward to the service and inspect the page; allow time for mounted ConfigMap refresh. Preserve distinct replica counts.

**Expected:** Each environment serves Release 2 with its own environment label and retains its replica count.

## Evidence and reflection

### Verify your result

- Record the commit or PR for each environment and verify the same release content.
- Capture the active production window and the blocked sync. Remove only the lab window, then confirm the approved revision is `Synced` and `Healthy`.

### Reflect

What does a production sync window enforce that PR approval does not?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="17" />

<LessonComplete course="argocd" id="17" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
