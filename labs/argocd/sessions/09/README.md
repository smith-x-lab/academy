# Session 09: Reconciliation architecture

**Goal:** Re-establish the beginner application in a new lab cluster; trace a commit through rendering, comparison and sync.

## Before you start

- Run the lab from `labs/argocd`. For k3d installation, see [Session 01](../01/README.md). Helm is optional in Session 13.
- Use the actual HTTPS URL of your SHA-1 learner repository.

## 1. Prepare your learner repository and create the cluster

If you deleted your beginner cluster in Session 08, that is expected. Keep your learner repository and Git history. If it lacks the intermediate files, copy them from the instructor's materials without overwriting your work in `apps/demo`. If you are joining at Level 2, follow the [course setup](../../README.md) to create your SHA-1 learner repository. `intermediate/base` is a clean snapshot of the Level 1 website.

Set `REPO_URL` to your learner repository's actual HTTPS URL.
```bash
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
k3d cluster create gitops-mid --wait --timeout 180s
kubectl config current-context
```
**Expected:** Cluster creation succeeds and the context is `k3d-gitops-mid`. Stop unless both are true.

## 2. Install Argo CD and sign in
```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/$ARGOCD_VERSION/manifests/install.yaml"
kubectl get pods -n argocd -w
```
**Expected:** The Argo CD Pods become ready. Stop the watch with Ctrl+C.

In a separate terminal, start `kubectl --context k3d-gitops-mid port-forward -n argocd svc/argocd-server 8080:443`. Follow [Session 02](../02/README.md) to log in and change the admin password. The insecure TLS exception is for localhost only.

## 3. Deploy the dev overlay and inspect reconciliation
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

## Checkpoint
Submit architecture notes, the deployed revision, ready Pods and status evidence.
