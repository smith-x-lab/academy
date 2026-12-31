---
title: "Security and trust model"
description: "Test allow and deny decisions for a candidate Argo CD role."
prev: {"text":"23. Scaling and performance","link":"/courses/argocd/senior/session-23"}
next: {"text":"25. Secrets and software supply chain","link":"/courses/argocd/senior/session-25"}
---

# 24. Security and trust model

<LessonMeta course="argocd" id="24" />

## Learning objectives

- Test allow and deny decisions for a candidate Argo CD role.
- Verify Kubernetes permissions for a scoped service account.
- Design a tenant identity map that separates callers, projects, and destination credentials.

## Concepts

- **Treat Git access as deployment access.** Protect tracked branches and minimize credential permissions and lifetimes.
- **Check separate trust boundaries.** Argo CD RBAC governs callers, AppProjects govern allowed scope, and Kubernetes RBAC governs cluster actions.
- **Constrain the renderer.** Repo-server can process untrusted input, so review egress and plugin capabilities. The lab designs live sync impersonation but does not enable it.

## Hands-on lab

Test offline Argo CD RBAC and a scoped Kubernetes service account using impersonated authorization checks. Design real sync impersonation but do not enable it.

<LabFiles course="argocd" id="24" />

### Before you start

- Use your learner repository and the dedicated senior cluster with both tenant namespaces in place.
- This exercise tests a candidate role and service account, not live Argo CD sync impersonation. Do not wire the role or account into Argo CD or disable admin.

### 1. Test the Argo CD and Kubernetes authorization boundaries

```bash
bash senior/scripts/check-context.sh
argocd admin settings rbac validate --policy-file sessions/24/rbac.csv
argocd admin settings rbac can role:team-a sync applications 'team-a/team-a-web' --policy-file sessions/24/rbac.csv
argocd admin settings rbac can role:team-a sync applications 'team-b/team-b-web' --policy-file sessions/24/rbac.csv
kubectl apply -f sessions/24/team-a-deployer.yaml
kubectl auth can-i create deployments -n platform-a --as=system:serviceaccount:platform-a:team-a-deployer
kubectl auth can-i create deployments -n platform-b --as=system:serviceaccount:platform-a:team-a-deployer
kubectl auth can-i get secrets -n platform-a --as=system:serviceaccount:platform-a:team-a-deployer
```
**Expected:** The two policy checks return allow, then deny; the Kubernetes checks return yes, no, no. Negative results may exit nonzero and are expected.

### 2. Design a production identity map

For this design-only phase, map the SSO group, team project, deployment service account, repository access, expiration, cluster registration and TLS trust. Document the impact of a compromised Git or API credential.

## Evidence and reflection

### Verify your result

- Record allow and deny results separately for the offline Argo CD role and the Kubernetes service account.
- Sketch the SSO group, project, repo access, destination identity, and protections. Mark production wiring as design-only.

### Reflect

If a caller passes Argo CD RBAC, what still limits the changes it can make in Kubernetes?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="24" />

<LessonComplete course="argocd" id="24" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
