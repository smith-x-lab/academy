---
title: "Deploy your first Application"
description: "Create an Argo CD Application from a Git repository, branch, and workload path."
prev: {"text":"02. Installation and configuration","link":"/courses/argocd/beginner/session-02"}
next: {"text":"04. Declarative Application and Git changes","link":"/courses/argocd/beginner/session-04"}
---

# 03. Deploy your first Application

<LessonMeta course="argocd" id="03" />

## Learning objectives

- Create an Argo CD Application from a Git repository, branch, and workload path.
- Deploy the demo with a manual sync and verify that the website responds.
- Use the resource tree to distinguish sync status from health.

## Concepts

- **Source** selects the Git repository, revision, and manifest path. **Destination** selects the cluster and namespace.
- **Register then sync.** Creating a manually synced Application records the desired state; syncing applies it to the cluster.
- **Sync and health answer different questions.** Sync reports a match with rendered configuration. Health reports how the resources are operating.

![An Argo CD Application connects a Git repository, revision, and path to a destination cluster and namespace. Sync measures whether resources match; health measures how they are running.](/visuals/argocd-101/session-03.svg)

*After your first sync, check both signals: `Synced` says the cluster matches Git; `Healthy` says the application is operating as expected.*

## Hands-on lab

Deploy the demo website from your learner repository. Compare status before and after synchronizing, inspect the tree and open the site through a port-forward.

<LabFiles course="argocd" id="03" />

### Before you start

- Argo CD is running in `k3d-gitops-course`. Keep the `localhost:8080` port-forward and CLI login from [Session 02](/courses/argocd/beginner/session-02).
- The public SHA-1 learner repository from the [course setup](/courses/argocd/setup) has the demo manifests on `main`. Export its HTTPS URL as `REPO_URL`.

### 1. Register the Application

Confirm both contexts, push `main`, and register the source and destination:

```bash
test "$(kubectl config current-context)" = k3d-gitops-course || { echo 'Select k3d-gitops-course first.' >&2; exit 1; }
argocd context
git ls-remote --exit-code "$REPO_URL" refs/heads/main
git push origin main
argocd app create gitops-web --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace gitops-demo --sync-option CreateNamespace=true
argocd app get gitops-web
argocd app diff gitops-web
```

**Expected:** The Application appears in Argo CD, but it has not deployed the workload yet. `argocd app diff` may exit with status 1 when it finds differences; that alone does not indicate an error.

### 2. Sync and inspect the resource tree

```bash
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl --context k3d-gitops-course get deploy,svc,pods -n gitops-demo
```

**Expected:** The Application becomes `Synced` and `Healthy`. Find the Deployment, Service, and Pods in the UI and terminal output.

### 3. Open the demo website

In another terminal, forward the demo Service and open http://localhost:8081/:

```bash
kubectl --context k3d-gitops-course port-forward -n gitops-demo svc/gitops-web 8081:80
```
**Expected:** The website shows **Release 1**. Keep the cluster and Application for the next lesson.

### If the source cannot be rendered

If Argo CD cannot compare or generate manifests and reports a repository fetch error, check the repo-server logs and distinguish an invalid URL or branch from a Git object-format mismatch:

```bash
kubectl --context k3d-gitops-course logs -n argocd deployment/argocd-repo-server --tail=60
git rev-parse --show-object-format
```

Use the learner-repository setup in the [root setup](/courses/argocd/setup) before retrying. Do not submit unsanitized logs.

## Evidence and reflection

### Verify your result

- Compare status before the first sync and after the Application is `Synced` and `Healthy`.
- Record the source commit ID and identify the Deployment, Service, and Pods in the resource tree.
- Confirm the website shows **Release 1** at `http://localhost:8081/`.

### Reflect

How could an Application be `Synced` while its Pods are unhealthy?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="03" />

<LessonComplete course="argocd" id="03" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
