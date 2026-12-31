# Session 19: Observability, performance and maintenance

**Goal:** Inspect component logs and metrics; formulate a safe upgrade and backup plan.

Start from the previous session. Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

```bash
kubectl logs -n argocd deploy/argocd-repo-server --tail=40
kubectl logs -n argocd statefulset/argocd-application-controller --tail=40
argocd app list
kubectl get svc -n argocd
```
In a separate terminal: `kubectl port-forward -n argocd svc/argocd-metrics 8082:8082`. Then inspect a few metric samples:
```bash
curl -fsS localhost:8082/metrics | grep '^argocd_app_info' | head
```
On the manually managed dev app introduce a bad path, inspect the rejection or comparison condition, restore the correct path, hard refresh and wait for health/sync:
```bash
argocd app set gitops-web-dev --path labs/argocd/intermediate/overlays/missing
argocd app get gitops-web-dev --refresh
argocd app set gitops-web-dev --path labs/argocd/intermediate/overlays/dev
argocd app get gitops-web-dev --hard-refresh
argocd app wait gitops-web-dev --health --sync --timeout 300
```
Optional backup on disposable cluster only; keep outside repo, private permissions:
```bash
umask 077
BACKUP_PATH=$(mktemp)
argocd admin export -n argocd > "$BACKUP_PATH"
test -s "$BACKUP_PATH" && echo "Backup produced (not submitted)"
rm -f "$BACKUP_PATH"
argocd admin settings validate -n argocd
```
Read the current upgrade guide for your chosen target; do not actually upgrade without an instructor-tested target and restore plan. Propose alert thresholds, notification recipients, scaling metrics and staged upgrade checks.

## Checkpoint
Submit non-sensitive metrics observations, log excerpts, a recovery explanation and a runbook; do not submit the backup.
