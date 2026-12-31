# Session 02: Installation and configuration

**Goal:** Verify the Kubernetes context; install a pinned release of Argo CD; log in using UI and CLI.

Use the `gitops-course` k3d cluster created in [Session 01](../01/README.md). If you do not have it, follow that session's k3d setup before installing Argo CD.

## Install
```bash
kubectl config use-context k3d-gitops-course
kubectl get nodes
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/${ARGOCD_VERSION:-v3.5.12}/manifests/install.yaml"
kubectl get pods -n argocd -w
```
Press Ctrl+C when all expected components are ready. Inspect CRDs with `kubectl get crd | grep argoproj.io`. Install the matching CLI using the root README; check `argocd version --client`.

In a dedicated terminal keep the following running:
```bash
kubectl port-forward -n argocd svc/argocd-server 8080:443
```
Open https://localhost:8080. Local self-signed warning is expected. In the original terminal:
```bash
argocd admin initial-password -n argocd
argocd login localhost:8080 --username admin --insecure
argocd version
argocd account update-password
```
Enter credentials interactively; never screenshot the secret. After confirming the new password works, delete the bootstrap secret with `kubectl delete secret argocd-initial-admin-secret -n argocd`. Keep port-forward running for remaining sessions.

## Checkpoint
Provide the client and server version and a screenshot of ready Pods or the empty Applications dashboard. Do not reveal passwords.
