# Session 26: Multi-tenancy and onboarding

**Goal:** Extend one tenant with a bounded ApplicationSet while protecting other tenants.

## Before you start

- Use the dedicated senior cluster with both tenant projects and your local Argo CD CLI connection.
- Set `REPO_URL` to your learner repository; the preview ApplicationSet reads its overlay from that repository.

## 1. Create the preview ApplicationSet

```bash
bash senior/scripts/check-context.sh
kubectl create namespace platform-a-preview
kubectl patch appproject team-a -n argocd --type merge --patch-file sessions/26/team-a-project-patch.yaml
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/26/preview-appset.yaml | kubectl apply -f -
kubectl get applicationsets,applications -n argocd
```
**Expected:** The ApplicationSet generates `team-a-preview`. Wait for the Application before continuing.

## 2. Sync preview and test the forbidden destination
```bash
argocd app sync team-a-preview
argocd app wait team-a-preview --health --sync --timeout 300
argocd app create forbidden-tenant --project team-a --repo "$REPO_URL" --revision main --path labs/argocd/senior/tenants/team-b --dest-server https://kubernetes.default.svc --dest-namespace platform-b
```
**Expected:** Preview becomes Synced and Healthy. The cross-tenant destination is refused or shows an `InvalidSpecError`. Never sync `forbidden-tenant`; delete it non-cascading if it exists.

## 3. Review the isolation trade-offs

Review the preview ApplicationSet's fixed project and strict template. The set preserves workloads on deletion; discuss create-update policy and the required controller override before choosing it for a real fleet. Compare separate repo, cluster and identity per team; the shared learner repository is a teaching simplification.

## Checkpoint
Submit generator output, project scope, negative case and isolation trade-off.
