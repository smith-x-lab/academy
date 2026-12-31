---
title: "Secrets and source integrity"
description: "Keep secret values outside Git and rendered output; explain signature enforcement and hydration."
prev: {"text":"15. Projects, RBAC and access control","link":"/courses/argocd/intermediate/session-15"}
next: {"text":"17. Change control and promotion","link":"/courses/argocd/intermediate/session-17"}
---

# 16. Secrets and source integrity

<LessonMeta course="argocd" id="16" />

## Learning objectives

Keep secret values outside Git and rendered output; explain signature enforcement and hydration.

## Concepts

Keep sensitive values at the destination, with the Git declaration pointing to a reference. Real teams often use External Secrets, Sealed Secrets or an equivalent controller and external store. Kubernetes Secret base64 is not encryption. Signature verification can constrain trusted source revisions. Hydration generates reviewable YAML into a separate branch; actual use requires carefully scoped write access and supported install components. The design-only examples are intentionally not enabled.

## Hands-on lab

Create a dummy runtime Secret outside Git, reference its key from the development Deployment, verify the rollout without reading the value, then remove the reference and Secret.

<LabFiles course="argocd" id="16" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

```bash
kubectl create secret generic demo-runtime -n mid-dev --from-literal=example=not-a-real-secret
cp sessions/16/secret-consumer-patch.yaml intermediate/overlays/dev/secret-consumer-patch.yaml
```
Add a patch path to the dev kustomization.yaml list; render and commit only the reference, never a Secret object. Enable sync manually:
```bash
kubectl kustomize intermediate/overlays/dev
git add intermediate/overlays/dev
git commit -m "lab: reference runtime secret"
git push origin main
argocd app get gitops-web-dev --refresh
argocd app sync gitops-web-dev
argocd app wait gitops-web-dev --health --sync --timeout 300
kubectl get secret demo-runtime -n mid-dev
kubectl rollout status deployment/gitops-web -n mid-dev
```
The local dummy emulates a destination-side secret provider. Do not print contents. Review external-secret.example.yaml, source-integrity.example.yaml and hydrator.example.yaml; these are design-only snippets and require an operator/store, trusted key, and hydrator install/write credential respectively. Document how a signed commit policy would reject an unsigned revision and how rendered YAML can be reviewed without exposing secrets.
Remove the patch entry and file, commit/push and sync; only then delete the dummy Secret.

## Evidence and reflection

Submit the reference YAML, non-secret verification and a proposed trust/secret architecture; no token or Secret contents.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="16" />

<LessonComplete course="argocd" id="16" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
