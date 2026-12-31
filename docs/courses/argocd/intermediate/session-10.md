---
title: "Diffing and resource ownership"
description: "Configure a replica-field exception and verify its effect during sync."
prev: {"text":"09. Reconciliation architecture","link":"/courses/argocd/intermediate/session-09"}
next: {"text":"11. Advanced sync strategies","link":"/courses/argocd/intermediate/session-11"}
---

# 10. Diffing and resource ownership

<LessonMeta course="argocd" id="10" />

## Learning objectives

- Configure a replica-field exception and verify its effect during sync.
- Identify the owning Application from a resource's tracking metadata.
- Distinguish an orphan warning from deletion and restore Git ownership of replicas.

## Concepts

- **Scope field ownership.** An autoscaler can legitimately change replicas. Ignore only the relevant field on the relevant workload; explicitly preserve it on sync when needed.
- **Distinguish diff from apply.** Server-side diff simulates an apply through the API server; it does not deploy anything.
- **Identify ownership.** Tracking identifies the owning Application. Orphan warnings report unmanaged resources without deleting them.

## Hands-on lab

Simulate an external scaling controller by hand, ignore only replicas, test preservation on sync, inspect annotations and orphan warnings, then restore ownership to Git.

<LabFiles course="argocd" id="10" />

### Before you start

- The dev Application from Session 09 is synced and healthy.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Introduce drift and inspect resource ownership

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

### 2. Compare using server-side diff
```bash
kubectl annotate application gitops-web-dev -n argocd argocd.argoproj.io/compare-options=ServerSideDiff=true --overwrite
argocd app get gitops-web-dev --hard-refresh
argocd app diff gitops-web-dev
```
### 3. Restore standard ownership and remove the test ConfigMap
```bash
kubectl annotate application gitops-web-dev -n argocd argocd.argoproj.io/compare-options-
kubectl patch application gitops-web-dev -n argocd --type merge -p '{"spec":{"ignoreDifferences":null,"syncPolicy":null}}'
kubectl delete configmap stray -n mid-dev
argocd app sync gitops-web-dev
argocd app wait gitops-web-dev --health --sync --timeout 300
```

## Evidence and reflection

### Verify your result

- Compare the diff before and after the exception. Observe the live count stay at two through sync while the exception applies.
- Record the tracking ID and confirm the orphan warning did not delete the test resource.
- Verify the temporary exception is gone and Git controls the replica count again.

### Reflect

Why is ignoring one field on one Deployment safer than ignoring Deployment differences across the cluster?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="10" />

<LessonComplete course="argocd" id="10" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
