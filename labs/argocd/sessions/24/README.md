# Session 24: Security and trust model

**Goal:** Separate Argo CD caller authorization, project restrictions and Kubernetes permissions.

## Before you start

- Use your learner repository and the dedicated senior cluster with both tenant namespaces in place.
- This exercise tests a candidate role and service account, not live Argo CD sync impersonation. Do not wire the role or account into Argo CD or disable admin.

## 1. Test the Argo CD and Kubernetes authorization boundaries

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

## 2. Design a production identity map

For this design-only phase, map the SSO group, team project, deployment service account, repository access, expiration, cluster registration and TLS trust. Document the impact of a compromised Git or API credential.

## Checkpoint
Submit an allow/deny matrix and threat model with credentials, actors and mitigations.
