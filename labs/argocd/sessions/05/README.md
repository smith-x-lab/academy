# Session 05: Automated synchronization and drift

**Goal:** Enable automated sync; demonstrate self-healing; distinguish pruning from synchronization.

Start from the previous session. See the [root setup](../../README.md).

## Enable automation
```bash
argocd app set gitops-web --sync-policy automated --self-heal --auto-prune
argocd app get gitops-web
```
Change replicas to 3 in apps/demo/deployment.yaml; commit and push.
```bash
git add apps/demo/deployment.yaml
git commit -m "scale: declare three replicas"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
kubectl scale deployment/gitops-web -n gitops-demo --replicas=1
kubectl get deployment gitops-web -n gitops-demo -w
```
Observe return to three replicas, then Ctrl+C. Now remove only the disposable ConfigMap:
```bash
git rm apps/demo/disposable.yaml
git commit -m "remove: retire disposable configmap"
git push origin main
argocd app get gitops-web --refresh
argocd app wait gitops-web --health --sync --timeout 300
kubectl get configmap -n gitops-demo
```
Expected: gitops-prune-me absent; gitops-web-content still exists. Do not reapply the old Application template (it does not declare automated sync).

## Checkpoint
Submit the Git revision, evidence of replica recovery, and verification that only the disposable ConfigMap was removed.
