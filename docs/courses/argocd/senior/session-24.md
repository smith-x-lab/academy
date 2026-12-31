---
title: "Security and trust model"
description: "Separate Argo CD caller authorization, project restrictions and Kubernetes permissions."
prev: {"text":"23. Scaling and performance","link":"/courses/argocd/senior/session-23"}
next: {"text":"25. Secrets and software supply chain","link":"/courses/argocd/senior/session-25"}
---

# 24. Security and trust model

<LessonMeta course="argocd" id="24" />

## Learning objectives

Separate Argo CD caller authorization, project restrictions and Kubernetes permissions.

## Concepts

Write access to a tracked, automatically deployed branch is powerful; treat review and branch protection as deployment controls. Limit actor permissions and identity lifetimes, and minimize ability to reach destination clusters. AppProjects are not enough on their own: validate Kubernetes RBAC and, where supported and configured, sync impersonation. Repo-server renders untrusted input, so restrict network egress and plugin capabilities. Test negative cases without modifying production authentication.

## Hands-on lab

Test offline Argo CD RBAC and a scoped Kubernetes service account using impersonated authorization checks. Design real sync impersonation but do not enable it.

<LabFiles course="argocd" id="24" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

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
Expected allow/deny for first two policy checks and yes/no/no for Kubernetes checks. Negative results may exit nonzero, which is expected. This tests a candidate role and service account, not live Argo CD sync impersonation. Do not wire it to Argo CD or disable admin. Design a production identity map: SSO group, team project, deployment service account, repository access, expiration, cluster registration and TLS trust. Document impact of a compromised Git or API credential.

## Evidence and reflection

Submit an allow/deny matrix and threat model with credentials, actors and mitigations.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="24" />

<LessonComplete course="argocd" id="24" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
