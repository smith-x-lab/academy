---
title: "GitOps and Argo CD concepts"
description: "Compare the replica count declared in Git with the live Deployment."
prev: {"text":"Course setup","link":"/courses/argocd/setup"}
next: {"text":"02. Installation and configuration","link":"/courses/argocd/beginner/session-02"}
---

# 01. GitOps and Argo CD concepts

<LessonMeta course="argocd" id="01" />

## Learning objectives

- Compare the replica count declared in Git with the live Deployment.
- Explain why a one-time apply does not correct later drift.
- Identify which system builds the image and which reconciles the deployment.

## Concepts

- **Desired state** is what the versioned manifests declare. **Live state** is what Kubernetes reports right now.
- **CI builds the image.** Argo CD pulls deployment configuration from Git. The repo server renders it; the application controller compares it with live resources and applies it on sync. The API server provides the UI and API.
- **Reconciliation repeats.** A one-time `kubectl apply` changes the cluster but does not keep checking it for drift.

![CI builds the image; Argo CD pulls the desired state from Git, compares it with the live cluster, and applies changes on sync.](/visuals/argocd-101/session-01.svg)

*In the lab, the file declares one replica while the cluster runs two. Notice what happens before and after you reapply.*

## Hands-on lab

Compare declarative YAML with an intentionally changed live Deployment. Record both replica counts and explain which state would win if a reconciler were enforcing Git.

<LabFiles course="argocd" id="01" />

### Before you start

- Follow the [course setup](/courses/argocd/setup) and work from `labs/argocd`.
- Install `kubectl` and have a running Docker engine.

### 1. Install k3d and create the lab cluster

Start Docker or Docker Desktop. Install k3d with `brew install k3d` if you use Homebrew, or download the binary for your OS and architecture from the [k3d release page](https://github.com/k3d-io/k3d/releases/latest) and put it on your `PATH`. See the [k3d installation guide](https://k3d.io/stable/#installation) for platform-specific steps.

```bash
docker info --format '{{.ServerVersion}}'
k3d version
k3d cluster create gitops-course --wait --timeout 180s
kubectl config use-context k3d-gitops-course
kubectl get nodes
```

**Expected:** The node is `Ready` and `kubectl config current-context` prints `k3d-gitops-course`. If your disposable course cluster already exists, select its context instead of creating it again. The course uses `kubectl port-forward`; do not publish application ports when creating the cluster.

### 2. Deploy the baseline and introduce drift

Deploy the demo without an Argo CD controller, then scale it directly in Kubernetes:

```bash
kubectl config current-context
kubectl create namespace baseline
kubectl apply -n baseline -f apps/demo/
kubectl rollout status deployment/gitops-web -n baseline --timeout=180s
kubectl scale deployment/gitops-web -n baseline --replicas=2
kubectl get deployment gitops-web -n baseline
grep replicas apps/demo/deployment.yaml
```
**Expected:** Wait for two replicas to be ready. The file still declares one; no Argo CD controller is running to correct the difference.

### 3. Reapply the file and verify

Apply the unchanged manifest and compare the new count with what you recorded:

```bash
kubectl apply -n baseline -f apps/demo/
kubectl rollout status deployment/gitops-web -n baseline --timeout=180s
kubectl get deployment gitops-web -n baseline
```

**Expected:** The Deployment returns to one replica. After recording the result, delete only the baseline namespace:

```bash
kubectl delete namespace baseline
```
Keep the k3d cluster for [Session 02](/courses/argocd/beginner/session-02).

## Evidence and reflection

### Verify your result

- Record the file's desired count, the live count after scaling, and the live count after reapplying: `1 → 2 → 1`.
- Name the tool that builds the image and the tool that would watch for drift after deployment.

### Reflect

Why did the live Deployment stay at two replicas until you reapplied the manifest?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="01" />

<LessonComplete course="argocd" id="01" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
