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

Use your learner repository and a dedicated senior cluster.

### Handoff from Level 2
Keep your Git history; the Level 2 cluster is no longer needed. If your learner repository lacks the senior files, copy them from the instructor's materials without overwriting your work. The tenant overlays reuse `intermediate/base`. For k3d installation, see [Session 01](/courses/argocd/beginner/session-01).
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

## Evidence and reflection

Submit a topology diagram, tenant Applications and short architecture decision record (ADR).

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="21" />

<LessonComplete course="argocd" id="21" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
