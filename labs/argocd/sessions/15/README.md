# Session 15: Projects, RBAC and access control

**Goal:** Implement repository and namespace boundaries; write and test narrowly scoped RBAC rules.

## Before you start

- The `course-mid` project and the dev and prod Applications are available. Keep `REPO_URL` set to your learner repository.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Apply the project role and test the equivalent policy offline

```bash
kubectl patch appproject course-mid -n argocd --type merge --patch-file sessions/15/rbac-project-patch.yaml
kubectl get appproject course-mid -n argocd -o yaml
argocd admin settings rbac validate --policy-file sessions/15/rbac-test-cm.yaml
argocd admin settings rbac can role:course-reviewer sync applications course-mid/gitops-web-dev --policy-file sessions/15/rbac-test-cm.yaml
argocd admin settings rbac can role:course-reviewer sync applications course-mid/gitops-web-prod --policy-file sessions/15/rbac-test-cm.yaml
```
These offline tests validate the equivalent global example, not the live AppProject role.

**Expected:** Dev sync is allowed and prod sync is denied. If a CLI flag differs, read `--help` and use the matching version.

## 2. Verify that the project rejects a forbidden destination
```bash
argocd app create blocked-mid --project course-mid --repo "$REPO_URL" --revision main --path labs/argocd/intermediate/overlays/dev --dest-server https://kubernetes.default.svc --dest-namespace forbidden
```
**Expected:** A denial or `InvalidSpecError`. If an app record appears, delete it using --cascade=false; do not sync.

## 3. Design group and service-account boundaries

Design (do not apply) an OIDC group-to-role mapping and per-team destination service-account strategy. Never disable the admin or edit global RBAC in this local lab.

## Checkpoint
Provide sanitized RBAC policy and a positive/negative authorization matrix.
