# Session 30: Disaster recovery and incident response

**Goal:** Rehearse backup and restore on an isolated management cluster.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

## Export
Do not run against an organization or production cluster. Only local namespaces and in-cluster destinations are used. Stop any automated policies or verify all apps are manual before exporting. Do not export real secrets.
```bash
bash senior/scripts/check-context.sh
umask 077
BACKUP_PATH=$(mktemp)
argocd admin export -n argocd > "$BACKUP_PATH"
test -s "$BACKUP_PATH" && echo "Export produced (do not submit)"
```
Keep the path in the same terminal, outside Git. If enough memory, create a second kind cluster (instructor option); import only to the new context:
```bash
kind create cluster --name gitops-senior-recovery
kubectl config use-context kind-gitops-senior-recovery
bash senior/scripts/check-context.sh kind-gitops-senior-recovery
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/v3.5.12/manifests/install.yaml"
kubectl rollout status deploy/argocd-server -n argocd --timeout=300s
for ns in platform-a platform-b platform-a-preview platform-adopt; do kubectl create namespace "$ns"; done
argocd admin import -n argocd - < "$BACKUP_PATH"
kubectl get appproject,applications,applicationsets -n argocd
```
The export can include auth settings; login to port 8083 (forward restored argocd-server 8083:443 in another terminal) using restored lab credentials, not fresh initial password blindly. Verify destinations, generated Application ownership, manual sync policy and readiness. Sync team-a-web and verify the workload. If imported generated Applications require repair, document it and restore definitions from Git instead. Do not connect restored instance to real clusters. If resources are limited, use Git bootstrap from Session 21 to recreate the two teams on a new disposable cluster after instructor-approved cleanup; distinguish this from import testing.
Record observed recovery time and backup age, never backup contents. Cleanup recovery cluster and local backup, switch back to main lab context and re-login to original port 8080:
```bash
kind delete cluster --name gitops-senior-recovery
kubectl config use-context kind-gitops-senior
rm -f "$BACKUP_PATH"
```
If skipped, remove backup after documenting alternative. Complete recovery-checklist.md.

## Checkpoint
Submit recovery timeline, restored revision and gaps; never submit backups, tokens or passwords.
