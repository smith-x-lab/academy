# Session 26: Multi-tenancy and onboarding

**Goal:** Extend one tenant with a bounded ApplicationSet while protecting other tenants.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
bash senior/scripts/check-context.sh
kubectl create namespace platform-a-preview
kubectl patch appproject team-a -n argocd --type merge --patch-file sessions/26/team-a-project-patch.yaml
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/26/preview-appset.yaml | kubectl apply -f -
kubectl get applicationsets,applications -n argocd
```
Wait for team-a-preview Application, then:
```bash
argocd app sync team-a-preview
argocd app wait team-a-preview --health --sync --timeout 300
argocd app create forbidden-tenant --project team-a --repo "$REPO_URL" --revision main --path labs/argocd/senior/tenants/team-b --dest-server https://kubernetes.default.svc --dest-namespace platform-b
```
Expected refusal or InvalidSpecError. Never sync forbidden-tenant; delete non-cascading if it exists. Review preview AppSet's fixed project and strict template. The set preserves workloads on deletion; discuss create-update policy and required controller override before choosing it for a real fleet. Compare separate repo, cluster and identity per team; the same fork is a teaching simplification.

## Checkpoint
Submit generator output, project scope, negative case and isolation trade-off.
