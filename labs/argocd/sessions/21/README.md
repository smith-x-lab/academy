# Session 21: Enterprise GitOps architecture

**Goal:** Design a control-plane topology and bootstrap two logically isolated teams.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

## Handoff from Level 2
Keep your fork and Git history. The Level 2 cleanup is expected; no intermediate cluster is required. Sync your fork with the instructor's complete repository without discarding learner changes. The senior tenant overlays reuse intermediate/base; existing Level 1 and 2 paths remain intact.
Prerequisites: Docker, kind (Kubernetes 1.30+ for the admission lab), kubectl, Git, Bash, Python 3 with PyYAML for review checks, Argo CD v3.5.12 CLI. Helm, Prometheus and a second cluster are optional. Use a disposable environment only.
```bash
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
kind create cluster --name gitops-senior
bash senior/scripts/check-context.sh
git push origin main
bash senior/scripts/bootstrap.sh
```
Run in another terminal: `kubectl --context kind-gitops-senior port-forward -n argocd svc/argocd-server 8080:443`. Follow Session 02's admin password/login instructions, local TLS exception only.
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
