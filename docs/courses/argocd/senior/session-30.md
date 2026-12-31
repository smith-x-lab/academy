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

Export the lab control plane, optionally restore into a separate clean kind cluster, verify tenant policy and perform a controlled sync. Use Git bootstrap as a lower-resource fallback and state which method was tested.

<LabFiles course="argocd" id="30" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

### Export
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

## Evidence and reflection

Submit recovery timeline, restored revision and gaps; never submit backups, tokens or passwords.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="30" />

<LessonComplete course="argocd" id="30" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
