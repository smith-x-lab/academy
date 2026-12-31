# Session 11: Advanced sync strategies

**Goal:** Configure bounded retries, automated reconciliation and approval-based pruning.

Start from the previous session. Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

```bash
kubectl patch application gitops-web-dev -n argocd --type merge --patch-file sessions/11/policy-patch.yaml
cp sessions/11/prune-demo.yaml intermediate/overlays/dev/protected-demo.yaml
cd intermediate/overlays/dev
# Add an item to the resources list in kustomization.yaml: protected-demo.yaml
cd ../../..
kubectl kustomize intermediate/overlays/dev
git add intermediate/overlays/dev
git commit -m "lab: add protected configmap"
git push origin main
argocd app get gitops-web-dev --refresh
argocd app wait gitops-web-dev --health --sync --timeout 300
kubectl get cm protected-demo -n mid-dev
```
Remove the resource entry in kustomization.yaml and delete protected-demo.yaml. Commit and push; refresh. Observe that the ConfigMap still exists and the operation needs approval. Approve only the deliberate lab deletion:
```bash
git add -A intermediate/overlays/dev
git commit -m "lab: request protected configmap removal"
git push origin main
argocd app get gitops-web-dev --refresh
kubectl get configmap protected-demo -n mid-dev
kubectl annotate application gitops-web-dev -n argocd "argocd.argoproj.io/deletion-approved=$(date -u +%Y-%m-%dT%H:%M:%SZ)" --overwrite
```
If auto-sync is not pending, explicitly sync with prune after reviewing diff. Wait and verify the ConfigMap is absent. Remove the approval annotation. Disable auto-sync for the next hook exercise with `argocd app set gitops-web-dev --sync-policy none`.

## Checkpoint
Submit the sync-policy YAML, proof the ConfigMap remains pending approval and proof it was removed after approval.
