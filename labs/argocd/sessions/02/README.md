# Session 02: Installation and configuration

**Goal:** Verify the Kubernetes context; install a pinned release of Argo CD; log in using UI and CLI.

## Before you start

- The `gitops-course` k3d cluster from [Session 01](../01/README.md) is running.
- The Argo CD CLI matches the server version pinned in the [course setup](../../README.md). Check with `argocd version --client`.

## 1. Install Argo CD in the course cluster

Select `k3d-gitops-course` and verify that its node is ready before installing:

```bash
kubectl config use-context k3d-gitops-course
kubectl get nodes
```

Install the controllers and custom resource definitions:

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/${ARGOCD_VERSION:-v3.5.12}/manifests/install.yaml"
kubectl get pods -n argocd -w
```
**Expected:** The Argo CD Pods become ready. Stop the watch with Ctrl+C and run `kubectl get crd | grep argoproj.io`; the output should include `applications.argoproj.io`.

## 2. Connect from your machine

In a dedicated terminal, start the port-forward and leave it running:
```bash
kubectl port-forward -n argocd svc/argocd-server 8080:443
```
Open https://localhost:8080. **Expected:** The Argo CD login page appears. A self-signed certificate warning is expected for this local lab.

## 3. Sign in and replace the bootstrap password

In the original terminal, read the initial password privately and enter it at the prompt. Do not copy it into screenshots or notes:

```bash
argocd admin initial-password -n argocd
argocd login localhost:8080 --username admin --insecure
argocd version
argocd account update-password
```
**Expected:** `argocd version` shows both client and server versions. After confirming the new password works, delete the bootstrap Secret with `kubectl delete secret argocd-initial-admin-secret -n argocd`. Keep the port-forward running for the remaining sessions.

## Checkpoint
Provide the client and server version and a screenshot of ready Pods or the empty Applications dashboard. Do not reveal passwords.
