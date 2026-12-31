# Session 14: ApplicationSets and app-of-apps

**Goal:** Generate Applications with a list generator; distinguish generated specs from hand-maintained apps.

## Before you start

- The `course-mid` project and `mid-stage` and `mid-prod` namespaces from Session 09 exist.
- Set `REPO_URL` to your learner repository and verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Generate stage and prod Applications

```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/14/applicationset.yaml | kubectl apply -f -
kubectl get applicationsets,applications -n argocd
```
**Expected:** `gitops-web-stage` and `gitops-web-prod` appear. Wait for both records before proceeding. They are manual sync apps by design.

## 2. Sync both environments and verify replicas
```bash
for env in stage prod; do
 argocd app sync "gitops-web-$env"
 argocd app wait "gitops-web-$env" --health --sync --timeout 300
 kubectl get deployments -n "mid-$env"
done
```
**Expected:** Stage has 2 replicas and prod has 3.

## 3. Compare generators and sketch a bootstrap design

Read the two parameters and strict template option. Explain why stage/prod do not manage dev. Compare list, Git-directory and cluster generators; sketch where a privileged bootstrap root Application could create the AppProject and ApplicationSet. The supplied project and ApplicationSet are applied directly, not by a root app. No deletion exercise on the active set; read create-update policy and controller override prerequisites before enabling it.

## Checkpoint
Submit ApplicationSet file, generated app names, namespace and replica counts, and explanation of deletion protection.
