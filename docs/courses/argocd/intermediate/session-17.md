---
title: "Change control and promotion"
description: "Apply a production sync window; promote one approved change across dev, stage and prod."
prev: {"text":"16. Secrets and source integrity","link":"/courses/argocd/intermediate/session-16"}
next: {"text":"18. CI/CD integration","link":"/courses/argocd/intermediate/session-18"}
---

# 17. Change control and promotion

<LessonMeta course="argocd" id="17" />

## Learning objectives

Apply a production sync window; promote one approved change across dev, stage and prod.

## Concepts

Promotion is a change to desired state for the next environment, not a manual copy of running objects. Use pull requests and approvals on important branches. A deny window can temporarily block synchronization despite an approved revision; it is a scheduling guard, not a replacement for reviewing changes. An emergency override needs explicit policy and audit. The three namespaces are simulated environments, not a production security boundary.

## Hands-on lab

Promote a content release one environment at a time, demonstrate production deny window, remove the lab window and verify the approved release.

<LabFiles course="argocd" id="17" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

Edit the dev release.yaml to replace Release 1 with Release 2. Commit, push, refresh, sync and verify dev. Stage promotion: copy only the release text change to stage/release.yaml (retain environment-specific text), commit/push, refresh and sync stage. Use a PR for production; merge after review. Before merging production, apply the test deny window:
```bash
kubectl patch appproject course-mid -n argocd --type merge --patch-file sessions/17/window-patch.yaml
argocd proj windows list course-mid
```
Change prod release.yaml to Release 2, commit via PR, merge, pull main. Refresh prod and attempt manual sync (expected blocked):
```bash
argocd app get gitops-web-prod --refresh
argocd app sync gitops-web-prod
```
The hourly window is intended to remain active; verify active window in UI. Remove only lab window after documenting denial:
```bash
kubectl patch appproject course-mid -n argocd --type merge -p '{"spec":{"syncWindows":null}}'
argocd app sync gitops-web-prod
argocd app wait gitops-web-prod --health --sync --timeout 300
```
For each environment use a local port-forward to the service and inspect the page; allow time for mounted ConfigMap refresh. Preserve distinct replica counts.

## Evidence and reflection

Provide commits for each environment, blocked sync evidence and final verification.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="17" />

<LessonComplete course="argocd" id="17" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
