---
title: "Automated synchronization and drift"
description: "Enable automated sync; demonstrate self-healing; distinguish pruning from synchronization."
prev: {"text":"04. Declarative Application and Git changes","link":"/courses/argocd/beginner/session-04"}
next: {"text":"06. Rollback and recovery","link":"/courses/argocd/beginner/session-06"}
---

# 05. Automated synchronization and drift

<LessonMeta course="argocd" id="05" />

## Learning objectives

Enable automated sync; demonstrate self-healing; distinguish pruning from synchronization.

## Concepts

Automated sync makes approved Git changes eligible for application without a manual click. Self-healing additionally corrects unsupported live edits that diverge from Git. Pruning allows removal of tracked resources no longer declared in Git. It is a deletion capability, so use a harmless disposable resource for the first test. Review configuration changes before merging and avoid enabling destructive automation blindly in real environments.

![Automated sync applies Git changes. Its self-heal option corrects live-only edits, and its auto-prune option removes tracked resources deleted from Git.](/visuals/argocd-101/session-05.svg)

*In the lab, predict what each setting will do before changing replicas or removing the disposable ConfigMap.*

## Hands-on lab

Enable auto-sync, commit a new replica target, deliberately scale the live Deployment, and observe convergence. Remove the disposable ConfigMap from Git to observe pruning.

<LabFiles course="argocd" id="05" />

Start from the previous session. See the [root setup](/courses/argocd/setup).

### Enable automation
```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
argocd app get gitops-web
```
Change replicas to 3 in apps/demo/deployment.yaml; commit and push.
```bash
git add apps/demo/deployment.yaml
git commit -m "scale: declare three replicas"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
kubectl scale deployment/gitops-web -n gitops-demo --replicas=1
kubectl get deployment gitops-web -n gitops-demo -w
```
Observe return to three replicas, then Ctrl+C. Now remove only the disposable ConfigMap:
```bash
git rm apps/demo/disposable.yaml
git commit -m "remove: retire disposable configmap"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
kubectl get configmap -n gitops-demo
```
Expected: gitops-prune-me absent; gitops-web-content still exists. Do not reapply the old Application template (it does not declare automated sync).

## Evidence and reflection

Submit the Git revision, evidence of replica recovery, and verification that only the disposable ConfigMap was removed.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="05" />

<LessonComplete course="argocd" id="05" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
