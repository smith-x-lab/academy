---
title: "Enterprise GitOps architecture"
description: "Design a control-plane topology and bootstrap two logically isolated teams."
prev: {"text":"20. Final project: multi-environment GitOps platform","link":"/courses/argocd/intermediate/session-20"}
next: {"text":"22. High availability and failure modes","link":"/courses/argocd/senior/session-22"}
---

# 21. Enterprise GitOps architecture

<LessonMeta course="argocd" id="21" />

## Learning objectives

Design a control-plane topology and bootstrap two logically isolated teams.

## Concepts

Platform ownership introduces shared failure domains and distinct responsibilities. Separate the source of desired state, the renderer, the controller and the workload data plane. Compare a central hub, per-team control planes and regional hubs. The single local instance used here models two teams through logical namespace and project boundaries; a production design may need independent credentials and clusters. The website extends the intermediate Kustomize base.

## Hands-on lab

Start a clean senior cluster, deploy two tenant Applications, compare project permissions and record an architectural decision.

<LabFiles course="argocd" id="21" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

### Handoff from Level 2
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

## Evidence and reflection

Submit a topology diagram, tenant Applications and short architecture decision record (ADR).

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="21" />

<LessonComplete course="argocd" id="21" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
