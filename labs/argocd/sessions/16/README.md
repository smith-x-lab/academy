# Session 16: Secrets and source integrity

**Goal:** Keep secret values outside Git and rendered output; explain signature enforcement and hydration.

## Before you start

- The dev Application and its overlay are available. Use only the dummy value supplied here, never a real credential.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Reference a dummy Secret and verify the rollout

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

## 2. Review the design-only integrations

The local dummy emulates a destination-side secret provider. Do not print contents. Review external-secret.example.yaml, source-integrity.example.yaml and hydrator.example.yaml; these are design-only snippets and require an operator/store, trusted key, and hydrator install/write credential respectively. Document how a signed commit policy would reject an unsigned revision and how rendered YAML can be reviewed without exposing secrets.

## 3. Remove the reference before deleting the dummy Secret
Remove the patch entry and file, commit/push and sync; only then delete the dummy Secret.

## Checkpoint
Submit the reference YAML, non-secret verification and a proposed trust/secret architecture; no token or Secret contents.
