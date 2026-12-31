# Session 01: GitOps and Argo CD concepts

**Goal:** Distinguish desired state from live state; describe the pull-based reconciliation model; distinguish CI from CD.

## Before you start

- Follow the [course setup](../../README.md) and work from `labs/argocd`.
- Install `kubectl` and have a running Docker engine.

## 1. Install k3d and create the lab cluster

Start Docker or Docker Desktop. Install k3d with `brew install k3d` if you use Homebrew, or download the binary for your OS and architecture from the [k3d release page](https://github.com/k3d-io/k3d/releases/latest) and put it on your `PATH`. See the [k3d installation guide](https://k3d.io/stable/#installation) for platform-specific steps.

```bash
docker info --format '{{.ServerVersion}}'
k3d version
k3d cluster create gitops-course --wait --timeout 180s
kubectl config use-context k3d-gitops-course
kubectl get nodes
```

**Expected:** The node is `Ready` and `kubectl config current-context` prints `k3d-gitops-course`. If your disposable course cluster already exists, select its context instead of creating it again. The course uses `kubectl port-forward`; do not publish application ports when creating the cluster.

## 2. Deploy the baseline and introduce drift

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

## 3. Reapply the file and verify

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
Keep the k3d cluster for [Session 02](../02/README.md).

## Checkpoint
Show the desired and live replica counts; explain why a plain kubectl apply is not continuous reconciliation.
