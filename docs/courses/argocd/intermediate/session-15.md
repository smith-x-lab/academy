---
title: "Projects, RBAC and access control"
description: "Define a scoped release-reviewer role in an AppProject."
prev: {"text":"14. ApplicationSets and app-of-apps","link":"/courses/argocd/intermediate/session-14"}
next: {"text":"16. Secrets and source integrity","link":"/courses/argocd/intermediate/session-16"}
---

# 15. Projects, RBAC and access control

<LessonMeta course="argocd" id="15" />

## Learning objectives

- Define a scoped release-reviewer role in an AppProject.
- Test a policy that allows development sync and denies production sync.
- Demonstrate that the AppProject rejects a forbidden destination.

## Concepts

- **AppProject boundaries** limit eligible repositories, destinations, and resource kinds. They do not replace Kubernetes authorization.
- **Argo CD RBAC** controls who can perform Argo CD actions. Keep defaults narrow and test both allow and deny.
- **SSO and sync impersonation** can map identity groups to roles and limit Kubernetes operations through service accounts. They remain design-only here.

## Hands-on lab

Add a project release-reviewer role, test an offline global policy example, and attempt an app targeting a forbidden namespace.

<LabFiles course="argocd" id="15" />

### Before you start

- The `course-mid` project and the dev and prod Applications are available. Keep `REPO_URL` set to your learner repository.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Apply the project role and test the equivalent policy offline

```bash
kubectl patch appproject course-mid -n argocd --type merge --patch-file sessions/15/rbac-project-patch.yaml
kubectl get appproject course-mid -n argocd -o yaml
argocd admin settings rbac validate --policy-file sessions/15/rbac-test-cm.yaml
argocd admin settings rbac can role:course-reviewer sync applications course-mid/gitops-web-dev --policy-file sessions/15/rbac-test-cm.yaml
argocd admin settings rbac can role:course-reviewer sync applications course-mid/gitops-web-prod --policy-file sessions/15/rbac-test-cm.yaml
```
These offline tests validate the equivalent global example, not the live AppProject role.

**Expected:** Dev sync is allowed and prod sync is denied. If a CLI flag differs, read `--help` and use the matching version.

### 2. Verify that the project rejects a forbidden destination
```bash
argocd app create blocked-mid --project course-mid --repo "$REPO_URL" --revision main --path labs/argocd/intermediate/overlays/dev --dest-server https://kubernetes.default.svc --dest-namespace forbidden
```
**Expected:** A denial or `InvalidSpecError`. If an app record appears, delete it using --cascade=false; do not sync.

### 3. Design group and service-account boundaries

Design (do not apply) an OIDC group-to-role mapping and per-team destination service-account strategy. Never disable the admin or edit global RBAC in this local lab.

## Evidence and reflection

### Verify your result

- Record the project role and identify the separate policy tested offline.
- Capture the development allow, production deny, and forbidden-destination rejection. Do not sync the negative test.

### Reflect

Why can a user be allowed to initiate sync while a destination is still denied by the AppProject?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="15" />

<LessonComplete course="argocd" id="15" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
