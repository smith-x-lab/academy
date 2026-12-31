---
title: "Declarative Application and Git changes"
description: "Apply a declarative Application manifest and identify its source and destination fields."
prev: {"text":"03. Deploy your first Application","link":"/courses/argocd/beginner/session-03"}
next: {"text":"05. Automated synchronization and drift","link":"/courses/argocd/beginner/session-05"}
---

# 04. Declarative Application and Git changes

<LessonMeta course="argocd" id="04" />

## Learning objectives

- Apply a declarative Application manifest and identify its source and destination fields.
- Push a workload change and inspect the refreshed diff before syncing.
- Verify the new website release and replica count after the sync.

## Concepts

- **Two kinds of manifests.** The Application manifest tells Argo CD where to look. The workload manifests in `apps/demo` describe what to deploy. Apply the Application separately; it is not part of its own workload source.
- **Refresh, diff, then sync.** Refresh updates the comparison against Git. The diff shows what would change. Sync applies the reviewed configuration.

![A Git commit changes the desired state. Argo CD renders it, refreshes the comparison, and shows a diff before a manual sync applies the change to the cluster.](/visuals/argocd-101/session-04.svg)

*In this lab, refresh and inspect the diff before syncing. The website and replica count do not change just because the diff is visible.*

## Hands-on lab

Replace the repository URL in the Application template, then publish Release 2 and scale the demo to two replicas through Git.

<LabFiles course="argocd" id="04" />

### Before you start

- The `gitops-web` Application from [Session 03](/courses/argocd/beginner/session-03) is `Synced` and `Healthy` in `k3d-gitops-course`.
- `REPO_URL` points to your learner repository. Run the commands from `labs/argocd`.

### 1. Declare the Application

Open `sessions/04/application.yaml` and identify its source and destination. Substitute your repository URL and apply the template:

```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/04/application.yaml | kubectl apply -f -
argocd app get gitops-web
```
**Expected:** `gitops-web` still points to the workload directory. The Application template is applied by you, not by the app's source directory.

### 2. Push and review the workload change

Set the page heading to **Release 2** in `apps/demo/content.yaml` and set `replicas: 2` in `apps/demo/deployment.yaml`. Push those changes and inspect the diff:

```bash
git add apps/demo/
git commit -m "release: publish site version 2"
git push origin main
argocd app get gitops-web --refresh
argocd app diff gitops-web
```

**Expected:** The diff shows the new website content and replica count. The manual Application has not yet applied them.

### 3. Sync the reviewed change

```bash
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl get deployment gitops-web -n gitops-demo
```
**Expected:** The Deployment reaches two ready replicas. Check for **Release 2** after the ConfigMap volume refreshes; restart the website port-forward from Session 03 if its target Pod changed.

## Evidence and reflection

### Verify your result

- Record the Application's source path and destination namespace, using only a non-secret repository URL.
- Save the reviewed workload diff and the commit ID before syncing.
- Confirm the updated website shows **Release 2** and the Deployment has two replicas.

### Reflect

What did refresh change, and what only changed after you synced?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="04" />

<LessonComplete course="argocd" id="04" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
