---
title: "Reconciliation architecture"
description: "Re-establish the beginner application in a new lab cluster; trace a commit through rendering, comparison and sync."
prev: {"text":"08. Troubleshooting and final project","link":"/courses/argocd/beginner/session-08"}
next: {"text":"10. Diffing and resource ownership","link":"/courses/argocd/intermediate/session-10"}
---

# 09. Reconciliation architecture

<LessonMeta course="argocd" id="09" />

## Learning objectives

Re-establish the beginner application in a new lab cluster; trace a commit through rendering, comparison and sync.

## Concepts

Git commits, manifest rendering, live-resource watches and synchronization are separate steps. A revision can be fetched without being deployed. Repository server errors stop manifest generation; controller errors affect comparison and operations. A hard refresh is useful for invalidating a cached render, not as a substitute for diagnosing failures. A disposable cluster makes the previous course cleanup harmless.

## Hands-on lab

Create the new course cluster, install the same pinned Argo CD release, deploy the development overlay and inspect a refresh.

<LabFiles course="argocd" id="09" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

### Start from Level 1
If you finished Session 08 and destroyed your cluster, that is expected. Keep your fork and Git history. Merge the instructor's intermediate files into your fork without overwriting your modified apps/demo files. If you are joining at Level 2, fork the combined repository instead. The intermediate/base directory is a clean snapshot of the same Level 1 website; your original files remain intact.
Use the actual clone URL for REPO_URL. If the course source repository already contains the new files, sync your fork without discarding learner changes. Run all commands from the Argo CD lab directory (labs/argocd). Prerequisites: kind, kubectl, Docker, Git, Bash/WSL, matching v3.5.12 CLI; Helm is optional in Session 13.
```bash
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
kind create cluster --name gitops-mid
kubectl config current-context
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/$ARGOCD_VERSION/manifests/install.yaml"
kubectl get pods -n argocd -w
```
Stop watch when ready. In a separate terminal start `kubectl port-forward -n argocd svc/argocd-server 8080:443`. Use Session 02 instructions to obtain/change the admin password and log in (local insecure TLS only). Then:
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
Expected: one ready Deployment in mid-dev, application synced and healthy. Keep cluster and port-forward until Session 20.

## Evidence and reflection

Submit architecture notes, the deployed revision, ready Pods and status evidence.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="09" />

<LessonComplete course="argocd" id="09" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
