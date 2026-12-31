---
title: "Advanced sync strategies"
description: "Configure bounded retries, automated reconciliation and approval-based pruning."
prev: {"text":"10. Diffing and resource ownership","link":"/courses/argocd/intermediate/session-10"}
next: {"text":"12. Hooks, waves and health checks","link":"/courses/argocd/intermediate/session-12"}
---

# 11. Advanced sync strategies

<LessonMeta course="argocd" id="11" />

## Learning objectives

Configure bounded retries, automated reconciliation and approval-based pruning.

## Concepts

Automation has independent controls for applying Git changes, repairing live drift and deleting removed resources. Retries should have a bounded backoff. Protect critical resources from automatic deletion and avoid replacing stateful objects without an explicit plan. ApplyOutOfSyncOnly can reduce unnecessary writes but selective sync skips hooks; do not enable it for the following hook lab. Keep allowEmpty disabled as protection against an empty rendered source.

## Hands-on lab

Add a harmless ConfigMap with prune confirmation, remove it from the overlay and verify it is retained until an explicit approval.

<LabFiles course="argocd" id="11" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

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

## Evidence and reflection

Submit the sync-policy YAML, proof the ConfigMap remains pending approval and proof it was removed after approval.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="11" />

<LessonComplete course="argocd" id="11" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
