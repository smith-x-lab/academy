---
title: "Disaster recovery and incident response"
description: "Rehearse backup and restore on an isolated management cluster."
prev: {"text":"29. Upgrades and migrations","link":"/courses/argocd/senior/session-29"}
next: {"text":"31. GitOps as a platform service","link":"/courses/argocd/senior/session-31"}
---

# 30. Disaster recovery and incident response

<LessonMeta course="argocd" id="30" />

## Learning objectives

Rehearse backup and restore on an isolated management cluster.

## Concepts

A GitOps recovery plan separates desired configuration from sensitive management state and workload data. An Argo CD export may include credentials or signing material; protect it like a secret. Restoration must verify cluster scope and policy before re-enabling delivery. A restore drill measures observed recovery time and recoverable state, not merely backup existence. Out-of-band access is essential when the deployment tool fails.

## Hands-on lab

Export the disposable control plane and import it into a fresh cluster with a separate kubeconfig. Verify tenant scope, sync the recorded revision and confirm workload readiness. Git bootstrap and tabletop are separate exercises, not substitutes for import.

<LabFiles course="argocd" id="30" />

### Prepare and export

Run from `labs/argocd` in a dedicated Bash terminal. Use a matching Argo CD v3.5.12 CLI and only disposable lab data. Freeze changes to the fork during the drill. Verify `team-a-web` is Synced/Healthy and record its full `.status.sync.revision`. Do not export if the instance has real secrets or external cluster registrations. The guard below rejects automated Applications or ApplicationSet templates, destinations other than the named lab namespaces, and registered cluster Secrets. If a guard fails, investigate; do not bypass it.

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

### Import into a clean cluster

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

Before syncing, confirm `team-a-web` is in project `team-a`, project allowlists match the approved fork and tenant namespaces, and any generated Applications have the expected ApplicationSet owner. If import fails or definitions need Git repair, record it separately; Git repairs do not prove import.

### Verify delivery and clean up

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

Record the source and recovery context names, elapsed recovery time, backup age, matching revision, policy checks and workload readiness. Verify no tenant-B workload was deployed by the tenant-A sync. Stop the recovery port-forward. On success or failure, delete **only the recovery cluster created by your run** using `KUBECONFIG="$RECOVERY_KUBECONFIG" k3d cluster delete "$RECOVERY_NAME"`; remove the three private files with `rm -f -- "$BACKUP_PATH" "$RECOVERY_KUBECONFIG" "$DR_DIR/argocd-config"` then `rmdir -- "$DR_DIR"`. If the drill stops after cluster creation but before kubeconfig export, verify ownership of the cluster and export its private kubeconfig before running the scoped deletion. Do not submit backup files, kubeconfigs, tokens or passwords.

## Evidence and reflection

Submit sanitized evidence of distinct contexts, restored scope, matching revision, workload readiness, measured recovery time and backup age. Never submit backups, kubeconfigs or credentials.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="30" />

<LessonComplete course="argocd" id="30" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
