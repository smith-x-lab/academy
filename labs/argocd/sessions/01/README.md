# Session 01: GitOps and Argo CD concepts

**Goal:** Distinguish desired state from live state; describe the pull-based reconciliation model; distinguish CI from CD.

Start with the [course setup](../../README.md).

## Install k3d and create the lab cluster

Start Docker or Docker Desktop. Install k3d with `brew install k3d` if you use Homebrew, or download the binary for your OS and architecture from the [k3d release page](https://github.com/k3d-io/k3d/releases/latest) and put it on your `PATH`. See the [k3d installation guide](https://k3d.io/stable/#installation) for platform-specific steps.

```bash
docker info --format '{{.ServerVersion}}'
k3d version
k3d cluster create gitops-course --wait --timeout 180s
kubectl config use-context k3d-gitops-course
kubectl get nodes
```

Continue only once the node is `Ready` and `kubectl config current-context` prints `k3d-gitops-course`. If you already created this **disposable course cluster**, reuse it rather than creating it again. The course uses `kubectl port-forward`, so no application ports need to be published when creating the cluster.

## Run the baseline
```bash
kubectl config current-context
kubectl create namespace baseline
kubectl apply -n baseline -f apps/demo/
kubectl rollout status deployment/gitops-web -n baseline --timeout=180s
kubectl scale deployment/gitops-web -n baseline --replicas=2
kubectl get deployment gitops-web -n baseline
grep replicas apps/demo/deployment.yaml
```
Wait for two replicas; the file declares one. No GitOps controller corrects this baseline. Reapply the directory and see the count return to one. Record the comparison, then delete only the baseline namespace:
```bash
kubectl apply -n baseline -f apps/demo/
kubectl delete namespace baseline
```
Keep the k3d cluster for [Session 02](../02/README.md).

## Checkpoint
Show the desired and live replica counts; explain why a plain kubectl apply is not continuous reconciliation.
