# Session 21: Enterprise GitOps architecture

**Goal:** Design a control-plane topology and bootstrap two logically isolated teams.

## Before you start

- Keep your Git history; the Level 2 cluster is no longer needed. If your learner repository lacks the senior files, copy them from the instructor's materials without overwriting your work. The tenant overlays reuse `intermediate/base`.
- Have Docker, k3d (Kubernetes 1.30+ for the admission lab), kubectl, Git, Bash, Python 3 with PyYAML for review checks, and the Argo CD v3.5.12 CLI. For k3d installation, see [Session 01](../01/README.md).
- Use disposable environments only. Session 28 provisions Prometheus temporarily; Session 30 needs a separate disposable cluster for the hands-on restore.

## 1. Create and bootstrap the senior cluster

Set `REPO_URL` to your learner repository before running the block:
```bash
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
k3d cluster create gitops-senior --wait --timeout 180s
bash senior/scripts/check-context.sh
git push origin main
bash senior/scripts/bootstrap.sh
```
**Expected:** The context guard confirms `k3d-gitops-senior` and bootstrap creates the two tenant projects and Applications.

## 2. Connect and sync both tenants

Run in another terminal: `kubectl --context k3d-gitops-senior port-forward -n argocd svc/argocd-server 8080:443`. Follow Session 02's admin password/login instructions, local TLS exception only.
```bash
argocd app sync team-a-web
argocd app sync team-b-web
argocd app wait team-a-web --health --sync --timeout 300
argocd app wait team-b-web --health --sync --timeout 300
kubectl get deploy -n platform-a
kubectl get deploy -n platform-b
kubectl get appproject -n argocd
```
**Expected:** Both Applications are Synced and Healthy. Tenant A has one replica, and tenant B has two.

## 3. Choose a topology and document failure domains

Record why both tenants use the same repository here but production source permissions should be separate. Draw hub/spoke and per-team alternatives; choose a topology for a fictional company and list failure domains.

## Checkpoint
Submit a topology diagram, tenant Applications and short architecture decision record (ADR).
