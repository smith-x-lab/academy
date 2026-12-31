# Session 24: Security and trust model

**Goal:** Separate Argo CD caller authorization, project restrictions and Kubernetes permissions.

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

## Checkpoint
Submit an allow/deny matrix and threat model with credentials, actors and mitigations.
