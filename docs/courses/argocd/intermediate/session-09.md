---
title: "Reconciliation architecture"
description: "Deploy the development overlay to a fresh intermediate lab cluster."
prev: {"text":"08. Troubleshooting and final project","link":"/courses/argocd/beginner/session-08"}
next: {"text":"10. Diffing and resource ownership","link":"/courses/argocd/intermediate/session-10"}
---

# 09. Reconciliation architecture

<LessonMeta course="argocd" id="09" />

## Learning objectives

- Deploy the development overlay to a fresh intermediate lab cluster.
- Verify the deployed Git revision, sync status, and workload readiness.
- Trace a revision through rendering, comparison, and sync.

## Concepts

- **Render:** The repo server prepares manifests from the selected Git revision. Fetching a commit does not deploy it.
- **Compare and sync:** The controller watches live resources, compares them with the manifests, and applies changes during sync.
- **Refresh:** A hard refresh invalidates a cached render; it does not fix a render or sync failure.

## Hands-on lab

Create the new course cluster, install the same pinned Argo CD release, deploy the development overlay and inspect a refresh.

<LabFiles course="argocd" id="09" />

### Before you start

- Run the lab from `labs/argocd`. For k3d installation, see [Session 01](/courses/argocd/beginner/session-01). Helm is optional in Session 13.
- Use the actual HTTPS URL of your SHA-1 learner repository.

### 1. Prepare your learner repository and create the cluster

If you deleted your beginner cluster in Session 08, that is expected. Keep your learner repository and Git history. If it lacks the intermediate files, copy them from the instructor's materials without overwriting your work in `apps/demo`. If you are joining at Level 2, follow the [course setup](/courses/argocd/setup) to create your SHA-1 learner repository. `intermediate/base` is a clean snapshot of the Level 1 website.

Set `REPO_URL` to your learner repository's actual HTTPS URL.
```bash
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
k3d cluster create gitops-mid --wait --timeout 180s
kubectl config current-context
```
**Expected:** Cluster creation succeeds and the context is `k3d-gitops-mid`. Stop unless both are true.

### 2. Install Argo CD and sign in
```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/$ARGOCD_VERSION/manifests/install.yaml"
kubectl get pods -n argocd -w
```
**Expected:** The Argo CD Pods become ready. Stop the watch with Ctrl+C.

In a separate terminal, start `kubectl --context k3d-gitops-mid port-forward -n argocd svc/argocd-server 8080:443`. Follow [Session 02](/courses/argocd/beginner/session-02) to log in and change the admin password. The insecure TLS exception is for localhost only.

### 3. Deploy the dev overlay and inspect reconciliation
```bash
for env in dev stage prod; do kubectl create namespace "mid-$env"; done
git push origin main
for f in project application; do
  sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" "sessions/09/$f.yaml" | kubectl apply -f -
done
argocd app sync gitops-web-dev
argocd app wait gitops-web-dev --health --sync --timeout 300
argocd app get gitops-web-dev --hard-refresh
kubectl logs -n argocd deploy/argocd-repo-server --tail=30
kubectl get statefulsets,deployments -n argocd
```
**Expected:** One ready Deployment in `mid-dev`; the Application is synced and healthy. Keep the cluster and port-forward until Session 20.

## Evidence and reflection

### Verify your result

- Confirm `gitops-web-dev` is `Synced` and `Healthy` at the intended commit in `mid-dev`.
- Record the ready Pods and identify which component renders and which compares and syncs.

### Reflect

How would you tell whether a Git commit was rendered but not yet applied?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="09" />

<LessonComplete course="argocd" id="09" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
