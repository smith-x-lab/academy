# Session 21: Enterprise GitOps architecture

**Goal:** Design a control-plane topology and bootstrap two logically isolated teams.

Use your learner repository and a dedicated senior cluster.

## Handoff from Level 2
Keep your Git history; the Level 2 cluster is no longer needed. If your learner repository lacks the senior files, copy them from the instructor's materials without overwriting your work. The tenant overlays reuse `intermediate/base`. For k3d installation, see [Session 01](../01/README.md).
Prerequisites: Docker, k3d (Kubernetes 1.30+ for the admission lab), kubectl, Git, Bash, Python 3 with PyYAML for review checks, Argo CD v3.5.12 CLI. No separate Prometheus install is needed; Session 28 provisions it temporarily. Session 30 needs a separate disposable cluster for the hands-on restore. Use disposable environments only.
```bash
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
k3d cluster create gitops-senior --wait --timeout 180s
bash senior/scripts/check-context.sh
git push origin main
bash senior/scripts/bootstrap.sh
```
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
One and two replicas are expected. Record why both use the same fork here but production source permissions should be separate. Draw hub/spoke and per-team alternatives; choose a topology for a fictional company and list failure domains.

## Checkpoint
Submit a topology diagram, tenant Applications and short architecture decision record (ADR).
