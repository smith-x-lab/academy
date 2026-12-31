---
title: "Secrets and source integrity"
description: "Reference a Kubernetes Secret without committing or rendering its value."
prev: {"text":"15. Projects, RBAC and access control","link":"/courses/argocd/intermediate/session-15"}
next: {"text":"17. Change control and promotion","link":"/courses/argocd/intermediate/session-17"}
---

# 16. Secrets and source integrity

<LessonMeta course="argocd" id="16" />

## Learning objectives

- Reference a Kubernetes Secret without committing or rendering its value.
- Verify the rollout without reading the Secret and clean up the reference before deleting it.
- Identify where signed-source verification and hydration fit in a delivery design.

## Concepts

- **Reference secrets at the destination.** Git can point to a Secret without storing its value. Kubernetes Secret base64 is not encryption.
- **Verify revisions separately.** A signature policy restricts which source revisions are trusted; it does not manage runtime secrets.
- **Hydration produces reviewable output.** A separate render branch needs supported components and scoped write access. External secret integration, signature verification, and hydration are design examples here.

## Hands-on lab

Create a dummy runtime Secret outside Git, reference its key from the development Deployment, verify the rollout without reading the value, then remove the reference and Secret.

<LabFiles course="argocd" id="16" />

### Before you start

- The dev Application and its overlay are available. Use only the dummy value supplied here, never a real credential.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Reference a dummy Secret and verify the rollout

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
**Expected:** The dummy Secret exists and the Deployment rolls out successfully without printing the Secret contents.

### 2. Review the design-only integrations

The local dummy emulates a destination-side secret provider. Do not print contents. Review external-secret.example.yaml, source-integrity.example.yaml and hydrator.example.yaml; these are design-only snippets and require an operator/store, trusted key, and hydrator install/write credential respectively. Document how a signed commit policy would reject an unsigned revision and how rendered YAML can be reviewed without exposing secrets.

### 3. Remove the reference before deleting the dummy Secret
Remove the patch entry and file, commit/push and sync; only then delete the dummy Secret.

## Evidence and reflection

### Verify your result

- Record the reference YAML and a successful rollout without exposing Secret contents.
- Confirm the reference is removed and synced before the temporary Secret is deleted.
- Sketch where secret resolution, signature verification, and hydration would run. Label these as design choices.

### Reflect

What did the rollout tell you that you did not need to learn by printing the Secret value?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="16" />

<LessonComplete course="argocd" id="16" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
