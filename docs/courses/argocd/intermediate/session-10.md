---
title: "Diffing and resource ownership"
description: "Separate expected controller-managed fields from real drift; examine resource tracking and orphan warnings."
prev: {"text":"09. Reconciliation architecture","link":"/courses/argocd/intermediate/session-09"}
next: {"text":"11. Advanced sync strategies","link":"/courses/argocd/intermediate/session-11"}
---

# 10. Diffing and resource ownership

<LessonMeta course="argocd" id="10" />

## Learning objectives

Separate expected controller-managed fields from real drift; examine resource tracking and orphan warnings.

## Concepts

A Deployment may be legitimately modified by an autoscaler, while Git continues to declare a replica count. Treat such ownership decisions narrowly: ignore the exact field on the exact workload, and preserve the field on sync when appropriate. Server-side diff uses the API server to simulate applying existing resources; it differs from server-side apply during an actual sync. Tracking identifies the owning Application, and orphan warnings report unmanaged resources rather than deleting them.

## Hands-on lab

Simulate an external scaling controller by hand, ignore only replicas, test preservation on sync, inspect annotations and orphan warnings, then restore ownership to Git.

<LabFiles course="argocd" id="10" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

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
A diff exit 1 means differences. Waiting may be required for status updates. The manually scaled count should stay 2 while ignored. Try server-side diff for this app:
```bash
kubectl annotate application gitops-web-dev -n argocd argocd.argoproj.io/compare-options=ServerSideDiff=true --overwrite
argocd app get gitops-web-dev --hard-refresh
argocd app diff gitops-web-dev
```
Restore standard ownership and remove test config:
```bash
kubectl annotate application gitops-web-dev -n argocd argocd.argoproj.io/compare-options-
kubectl patch application gitops-web-dev -n argocd --type merge -p '{"spec":{"ignoreDifferences":null,"syncPolicy":null}}'
kubectl delete configmap stray -n mid-dev
argocd app sync gitops-web-dev
argocd app wait gitops-web-dev --health --sync --timeout 300
```

## Evidence and reflection

Provide before/after diff, tracking ID and evidence that orphan monitoring does not delete the test resource.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="10" />

<LessonComplete course="argocd" id="10" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
