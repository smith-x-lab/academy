# Session 29: Upgrades and migrations

**Goal:** Rehearse a safe installation change and adopt an existing workload without prune.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
bash senior/scripts/check-context.sh
kubectl apply --server-side --force-conflicts --dry-run=server -n argocd -f "https://raw.githubusercontent.com/argoproj/argo-cd/v3.5.12/manifests/install.yaml"
```
This rehearses admission of the current pinned manifest, not a newer release or a true upgrade. Read version-specific upgrade guides and complete upgrade-checklist.md. Optionally instructor may select a verified supported target and rehearse separately.
Adopt an existing app:
```bash
kubectl create namespace platform-adopt
kubectl apply -k senior/tenants/adoption
kubectl rollout status deployment/gitops-web -n platform-adopt --timeout=180s
for kind in project application; do
 sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" "sessions/29/adoption-$kind.yaml" | kubectl apply -f -
done
argocd app get adoption-web --refresh
argocd app diff adoption-web
argocd app sync adoption-web
argocd app wait adoption-web --health --sync --timeout 300
kubectl get deployment gitops-web -n platform-adopt -o yaml
```
Inspect tracking annotation and document ownership. Prune was not enabled. Keep this app for recovery or delete non-cascading plus its separate namespace before backup, documenting choice.

## Checkpoint
Submit dry-run output, tracking evidence, adoption diff and upgrade/rollback checklist.
