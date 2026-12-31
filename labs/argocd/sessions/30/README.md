# Session 30: Disaster recovery and incident response

**Goal:** Import a lab export into a fresh, isolated management cluster and prove it can reconcile the expected Git revision.

## Before you start

- Run from `labs/argocd` in a dedicated Bash terminal with a matching Argo CD v3.5.12 CLI and only disposable lab data.
- Freeze changes to the learner repository during the drill. Verify `team-a-web` is Synced/Healthy and record its full `.status.sync.revision`.
- Do not export if the instance has real secrets or external cluster registrations. Arrange a fresh isolated cluster for hands-on recovery.

## 1. Guard the source and export privately

The checks below reject automated Applications or ApplicationSet templates, destinations other than the named lab namespaces, and registered cluster Secrets. If a guard fails, investigate; do not bypass it.

```bash
set -euo pipefail
bash senior/scripts/check-context.sh
SOURCE=k3d-gitops-senior
ARGOCD_VERSION=v3.5.12
umask 077
DR_DIR=$(mktemp -d)
BACKUP_PATH="$DR_DIR/export.yaml"
RECOVERY_KUBECONFIG="$DR_DIR/kubeconfig"
RECOVERY_NAME=gitops-senior-recovery
RECOVERY_CONTEXT=k3d-$RECOVERY_NAME
source_k() { kubectl --context "$SOURCE" -n argocd "$@"; }
source_k get applications,applicationsets -o json | python3 sessions/30/check-scope.py
SOURCE_CLUSTERS=$(source_k get secret -l argocd.argoproj.io/secret-type=cluster -o name)
test -z "$SOURCE_CLUSTERS"
SOURCE_UID=$(source_k get namespace kube-system -o jsonpath='{.metadata.uid}')
test -n "$SOURCE_UID"
test "$(source_k get application team-a-web -o jsonpath='{.status.sync.status}/{.status.health.status}')" = Synced/Healthy
REVISION=$(source_k get application team-a-web -o jsonpath='{.status.sync.revision}')
[[ "$REVISION" =~ ^[0-9a-f]{40}$ ]]
argocd admin export --context "$SOURCE" -n argocd > "$BACKUP_PATH"
test -s "$BACKUP_PATH"
date -u +%FT%TZ
```
**Expected:** The source checks pass and the private export is nonempty. Record the timestamp without opening or sharing the file.

## 2. Import into a clean cluster

Start the recovery timer. The recovery kubeconfig is separate: the original context is never switched. If you cannot run both clusters, use an instructor-provided disposable host for the recovery cluster, or stop the source lab cluster after export with `k3d cluster stop "$SOURCE_NAME"` under instructor supervision and restart it after the drill with `k3d cluster start "$SOURCE_NAME"` (set `SOURCE_NAME=gitops-senior`). Keep the export private in transit and at rest. If no safe restore environment is available, record a tabletop or Git-bootstrap rehearsal instead, and arrange an actual import before claiming the hands-on capstone.

```bash
k3d cluster list -o json | python3 -c '
import json, sys
if any(cluster["name"] == sys.argv[1] for cluster in (json.load(sys.stdin) or [])):
    raise SystemExit("STOP: recovery cluster name already in use")
' "$RECOVERY_NAME"
k3d cluster create "$RECOVERY_NAME" --wait --timeout 180s \
  --kubeconfig-update-default=false --kubeconfig-switch-context=false
k3d kubeconfig get "$RECOVERY_NAME" > "$RECOVERY_KUBECONFIG"
test "$(kubectl --kubeconfig "$RECOVERY_KUBECONFIG" config current-context)" = "$RECOVERY_CONTEXT"
recovery_k() { kubectl --kubeconfig "$RECOVERY_KUBECONFIG" --context "$RECOVERY_CONTEXT" "$@"; }
RECOVERY_UID=$(recovery_k get namespace kube-system -o jsonpath='{.metadata.uid}')
test -n "$RECOVERY_UID"
test "$SOURCE_UID" != "$RECOVERY_UID"
recovery_k create namespace argocd
recovery_k apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/$ARGOCD_VERSION/manifests/install.yaml"
for component in deployment/argocd-server deployment/argocd-repo-server statefulset/argocd-application-controller; do
  recovery_k rollout status -n argocd "$component" --timeout=300s
done
BEFORE=$(recovery_k get applications,applicationsets -n argocd -o name)
test -z "$BEFORE"
for ns in platform-a platform-b platform-a-preview platform-adopt; do recovery_k create namespace "$ns"; done
argocd admin import --kubeconfig "$RECOVERY_KUBECONFIG" --context "$RECOVERY_CONTEXT" -n argocd - < "$BACKUP_PATH"
recovery_k get applications,applicationsets -n argocd -o json | python3 sessions/30/check-scope.py
RECOVERY_CLUSTERS=$(recovery_k get secret -n argocd -l argocd.argoproj.io/secret-type=cluster -o name)
test -z "$RECOVERY_CLUSTERS"
recovery_k get appprojects,applications,applicationsets -n argocd
recovery_k get appproject team-a team-b -n argocd -o custom-columns='PROJECT:.metadata.name,REPOS:.spec.sourceRepos,SERVER:.spec.destinations[*].server,NAMESPACE:.spec.destinations[*].namespace'
BEFORE_WORKLOADS=$(recovery_k get deployment -n platform-a -o name)
test -z "$BEFORE_WORKLOADS"
BEFORE_OTHER_TENANT=$(recovery_k get deployment -n platform-b -o name)
test -z "$BEFORE_OTHER_TENANT"
```

**Expected:** The recovery cluster has a different UID, the imported projects and Applications are present, and neither tenant has a Deployment yet.

Before syncing, confirm `team-a-web` is in project `team-a`, project allowlists match the approved learner repository and tenant namespaces, and any generated Applications have the expected ApplicationSet owner. If import fails or definitions need Git repair, record it separately; Git repairs do not prove import.

## 3. Verify same-revision delivery

In a second terminal use the private kubeconfig path from this run: `kubectl --kubeconfig "$RECOVERY_KUBECONFIG" --context k3d-gitops-senior-recovery -n argocd port-forward svc/argocd-server 8083:443`. Set the variable there first; do not share or submit the file. Verify the forward is listening before login. Use the restored lab credentials, not the fresh bootstrap password. The insecure flag below is for localhost only.

```bash
argo_recovery() { argocd --config "$DR_DIR/argocd-config" --server localhost:8083 "$@"; }
argo_recovery login localhost:8083 --username admin --insecure
argo_recovery app sync team-a-web --revision "$REVISION"
argo_recovery app wait team-a-web --sync --health --timeout 300
test "$(recovery_k get application team-a-web -n argocd -o jsonpath='{.status.sync.revision}')" = "$REVISION"
recovery_k rollout status deployment/gitops-web -n platform-a --timeout=180s
recovery_k get deployment/gitops-web -n platform-a
AFTER_OTHER_TENANT=$(recovery_k get deployment -n platform-b -o name)
test -z "$AFTER_OTHER_TENANT"
date -u +%FT%TZ
```

**Expected:** Tenant A is Synced and Healthy at the recorded revision with a ready Deployment. There is no Deployment in tenant B.

## 4. Record evidence and clean up

Record the source and recovery context names, elapsed recovery time, backup age, matching revision, policy checks and workload readiness. Verify no tenant-B workload was deployed by the tenant-A sync. Stop the recovery port-forward. On success or failure, delete **only the recovery cluster created by your run** using `KUBECONFIG="$RECOVERY_KUBECONFIG" k3d cluster delete "$RECOVERY_NAME"`; remove the three private files with `rm -f -- "$BACKUP_PATH" "$RECOVERY_KUBECONFIG" "$DR_DIR/argocd-config"` then `rmdir -- "$DR_DIR"`. If the drill stops after cluster creation but before kubeconfig export, verify ownership of the cluster and export its private kubeconfig before running the scoped deletion. Do not submit backup files, kubeconfigs, tokens or passwords.

## Checkpoint

Complete `recovery-checklist.md`. Classify evidence as actual isolated import, Git bootstrap, or tabletop. Only actual import with verified delivery satisfies the hands-on capstone requirement.
