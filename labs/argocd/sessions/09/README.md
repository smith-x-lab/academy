# Session 09: Reconciliation architecture

**Goal:** Re-establish the beginner application in a new lab cluster; trace a commit through rendering, comparison and sync.

Start from the previous session; run in the disposable k3d cluster `gitops-mid` (context `k3d-gitops-mid`).

## Start from Level 1
If you deleted your beginner cluster in Session 08, that is expected. Keep your learner repository and Git history. If it lacks the intermediate files, copy them from the instructor's materials without overwriting your work in `apps/demo`. If you are joining at Level 2, follow the [course setup](../../README.md) to create your SHA-1 learner repository. `intermediate/base` is a clean snapshot of the Level 1 website.

Run the lab from `labs/argocd`. For k3d installation, see [Session 01](../01/README.md). Helm is optional in Session 13. Set `REPO_URL` to your learner repository's actual HTTPS URL.
```bash
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
k3d cluster create gitops-mid --wait --timeout 180s
kubectl config current-context
```
Stop unless creation succeeded and the context is `k3d-gitops-mid`.
```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/$ARGOCD_VERSION/manifests/install.yaml"
kubectl get pods -n argocd -w
```
Stop watch when ready. In a separate terminal start `kubectl --context k3d-gitops-mid port-forward -n argocd svc/argocd-server 8080:443`. Use Session 02 instructions to obtain/change the admin password and log in (local insecure TLS only). Then:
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

## Checkpoint
Submit architecture notes, the deployed revision, ready Pods and status evidence.
