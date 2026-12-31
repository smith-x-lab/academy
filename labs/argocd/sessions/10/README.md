# Session 10: Diffing and resource ownership

**Goal:** Separate expected controller-managed fields from real drift; examine resource tracking and orphan warnings.

## Before you start

- The dev Application from Session 09 is synced and healthy.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Introduce drift and inspect resource ownership

```bash
kubectl scale deployment/gitops-web -n mid-dev --replicas=2
argocd app get gitops-web-dev --refresh
argocd app diff gitops-web-dev
kubectl patch application gitops-web-dev -n argocd --type merge --patch-file sessions/10/ignore-patch.yaml
argocd app get gitops-web-dev --refresh
argocd app diff gitops-web-dev
argocd app sync gitops-web-dev
kubectl get deployment gitops-web -n mid-dev
kubectl get deployment gitops-web -n mid-dev -o jsonpath='{.metadata.annotations.argocd\.argoproj\.io/tracking-id}'
kubectl create configmap stray -n mid-dev --from-literal=demo=unmanaged
argocd app get gitops-web-dev --refresh
argocd app resources gitops-web-dev --orphaned
```
**Expected:** A diff exit 1 means differences. The manually scaled count should stay at 2 while ignored. The `stray` ConfigMap remains present as an orphan; status updates may take time.

## 2. Compare using server-side diff
```bash
kubectl annotate application gitops-web-dev -n argocd argocd.argoproj.io/compare-options=ServerSideDiff=true --overwrite
argocd app get gitops-web-dev --hard-refresh
argocd app diff gitops-web-dev
```
## 3. Restore standard ownership and remove the test ConfigMap
```bash
kubectl annotate application gitops-web-dev -n argocd argocd.argoproj.io/compare-options-
kubectl patch application gitops-web-dev -n argocd --type merge -p '{"spec":{"ignoreDifferences":null,"syncPolicy":null}}'
kubectl delete configmap stray -n mid-dev
argocd app sync gitops-web-dev
argocd app wait gitops-web-dev --health --sync --timeout 300
```

## Checkpoint
Provide before/after diff, tracking ID and evidence that orphan monitoring does not delete the test resource.
