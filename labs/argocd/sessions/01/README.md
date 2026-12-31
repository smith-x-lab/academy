# Session 01: GitOps and Argo CD concepts

**Goal:** Distinguish desired state from live state; describe the pull-based reconciliation model; distinguish CI from CD.

Start from the previous session. See the [root setup](../../README.md).

## Run the baseline
```bash
kind create cluster --name gitops-course
kubectl config current-context
kubectl get nodes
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
Keep the kind cluster for session 02.

## Checkpoint
Show the desired and live replica counts; explain why a plain kubectl apply is not continuous reconciliation.
