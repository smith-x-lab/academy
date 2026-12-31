# Session 15: Projects, RBAC and access control

**Goal:** Implement repository and namespace boundaries; write and test narrowly scoped RBAC rules.

Start from the previous session. Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

```bash
kubectl patch appproject course-mid -n argocd --type merge --patch-file sessions/15/rbac-project-patch.yaml
kubectl get appproject course-mid -n argocd -o yaml
argocd admin settings rbac validate --policy-file sessions/15/rbac-test-cm.yaml
argocd admin settings rbac can role:course-reviewer sync applications course-mid/gitops-web-dev --policy-file sessions/15/rbac-test-cm.yaml
argocd admin settings rbac can role:course-reviewer sync applications course-mid/gitops-web-prod --policy-file sessions/15/rbac-test-cm.yaml
```
These offline tests validate the equivalent global example; the live AppProject role is separate. Expected allow dev, deny prod. If CLI flag differs, read --help and use the matching version. Test project restriction:
```bash
argocd app create blocked-mid --project course-mid --repo "$REPO_URL" --revision main --path labs/argocd/intermediate/overlays/dev --dest-server https://kubernetes.default.svc --dest-namespace forbidden
```
Expected denial or InvalidSpecError. If an app record appears, delete it using --cascade=false; do not sync. Design (do not apply) an OIDC group-to-role mapping and per-team destination service-account strategy. Never disable the admin or edit global RBAC in this local lab.

## Checkpoint
Provide sanitized RBAC policy and a positive/negative authorization matrix.
