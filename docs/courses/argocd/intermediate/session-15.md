---
title: "Projects, RBAC and access control"
description: "Implement repository and namespace boundaries; write and test narrowly scoped RBAC rules."
prev: {"text":"14. ApplicationSets and app-of-apps","link":"/courses/argocd/intermediate/session-14"}
next: {"text":"16. Secrets and source integrity","link":"/courses/argocd/intermediate/session-16"}
---

# 15. Projects, RBAC and access control

<LessonMeta course="argocd" id="15" />

## Learning objectives

Implement repository and namespace boundaries; write and test narrowly scoped RBAC rules.

## Concepts

AppProjects constrain permitted repositories, destinations and resource types, but are not a replacement for Kubernetes authorization. RBAC rules answer which authenticated identities can perform Argo CD actions. Test both allowed and denied cases, and keep default permissions minimal. Production SSO maps verified identity-provider groups to roles; impersonation can further limit Kubernetes operations using a destination service account. Neither is configured on a shared server in this lab.

## Hands-on lab

Add a project release-reviewer role, test an offline global policy example, and attempt an app targeting a forbidden namespace.

<LabFiles course="argocd" id="15" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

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

## Evidence and reflection

Provide sanitized RBAC policy and a positive/negative authorization matrix.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="15" />

<LessonComplete course="argocd" id="15" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
