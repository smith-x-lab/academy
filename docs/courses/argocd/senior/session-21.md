---
title: "Enterprise GitOps architecture"
description: "Bootstrap two tenant Applications with separate project and namespace boundaries."
prev: {"text":"20. Final project: multi-environment GitOps platform","link":"/courses/argocd/intermediate/session-20"}
next: {"text":"22. High availability and failure modes","link":"/courses/argocd/senior/session-22"}
---

# 21. Enterprise GitOps architecture

<LessonMeta course="argocd" id="21" />

## Learning objectives

- Bootstrap two tenant Applications with separate project and namespace boundaries.
- Verify each team's workload and compare the project permissions.
- Choose a platform topology and document its failure domains and isolation trade-offs.

## Concepts

- **Separate responsibilities.** Git holds desired state, the renderer produces manifests, the controller delivers changes, and workloads serve traffic in the data plane.
- **Compare failure domains.** A central hub, regional hubs, and per-team control planes share different dependencies.
- **Know the lab's limits.** One local instance uses namespace and project boundaries. Production isolation may require separate clusters or credentials.

## Hands-on lab

Start a clean senior cluster, deploy two tenant Applications, compare project permissions and record an architectural decision.

<LabFiles course="argocd" id="21" />

### Before you start

- Keep your Git history; the Level 2 cluster is no longer needed. If your learner repository lacks the senior files, copy them from the instructor's materials without overwriting your work. The tenant overlays reuse `intermediate/base`.
- Have Docker, k3d (Kubernetes 1.30+ for the admission lab), kubectl, Git, Bash, Python 3 with PyYAML for review checks, and the Argo CD v3.5.12 CLI. For k3d installation, see [Session 01](/courses/argocd/beginner/session-01).
- Use disposable environments only. Session 28 provisions Prometheus temporarily; Session 30 needs a separate disposable cluster for the hands-on restore.

### 1. Create and bootstrap the senior cluster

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

### 2. Connect and sync both tenants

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

### 3. Choose a topology and document failure domains

Record why both tenants use the same repository here but production source permissions should be separate. Draw hub/spoke and per-team alternatives; choose a topology for a fictional company and list failure domains.

## Evidence and reflection

### Verify your result

- Record both tenant Applications, their project and destination, and the ready replica counts.
- Draw the control-plane and workload boundaries. Write a short architecture decision with the primary failure domain and a trade-off.

### Reflect

What becomes a shared dependency when two teams use a central hub, even if their namespaces differ?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="21" />

<LessonComplete course="argocd" id="21" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
