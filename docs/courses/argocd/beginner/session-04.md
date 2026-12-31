---
title: "Declarative Application and Git changes"
description: "Read an Application manifest; manage its source and destination declaratively; inspect differences before syncing."
prev: {"text":"03. Deploy your first Application","link":"/courses/argocd/beginner/session-03"}
next: {"text":"05. Automated synchronization and drift","link":"/courses/argocd/beginner/session-05"}
---

# 04. Declarative Application and Git changes

<LessonMeta course="argocd" id="04" />

## Learning objectives

Read an Application manifest; manage its source and destination declaratively; inspect differences before syncing.

## Concepts

An Application is itself a Kubernetes custom resource. Managing its specification in a file allows review and repeatable setup. Keep the Application file outside the workload source directory so Argo CD does not inadvertently deploy its own definition. Use an explicit branch for this learning workflow, and commit workload changes before asking Argo CD to reconcile. A refresh updates comparison; a sync applies changes.

![A Git commit changes the desired state. Argo CD renders it, refreshes the comparison, and shows a diff before a manual sync applies the change to the cluster.](/visuals/argocd-101/session-04.svg)

*In this lab, refresh and inspect the diff before syncing. The website and replica count do not change just because the diff is visible.*

## Hands-on lab

Apply the supplied Application template after substituting your fork URL. Commit a change to the website and scale configuration, refresh, inspect the diff and sync.

<LabFiles course="argocd" id="04" />

Start from the previous session. See the [root setup](/courses/argocd/setup).

### Declare the Application
```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/04/application.yaml | kubectl apply -f -
argocd app get gitops-web
```
Edit apps/demo/content.yaml: change Release 1 to Release 2. Edit apps/demo/deployment.yaml: set replicas to 2.
```bash
git add apps/demo/
git commit -m "release: publish site version 2"
git push origin main
argocd app get gitops-web --refresh
argocd app diff gitops-web
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl get deployment gitops-web -n gitops-demo
```
Check the website after the ConfigMap volume has refreshed (allow a short delay; restart port-forward if its target Pod changed). The Application template itself is applied by you, not by the app's source directory.

## Evidence and reflection

Provide the Application manifest with non-secret repository URL, Git commit ID and the final replica count.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="04" />

<LessonComplete course="argocd" id="04" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
