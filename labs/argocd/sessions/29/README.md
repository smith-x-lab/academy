# Session 29: Upgrades and migrations

**Goal:** Rehearse a safe installation change and adopt an existing workload without prune.

## Before you start

- Use your learner repository and the dedicated senior cluster with the pinned Argo CD installation.
- Have `REPO_URL` set to your learner repository for the adoption templates. An actual upgrade is a separate advanced exercise.

## 1. Dry-run the pinned installation

```bash
bash senior/scripts/check-context.sh
kubectl apply --server-side --force-conflicts --dry-run=server -n argocd -f "https://raw.githubusercontent.com/argoproj/argo-cd/v3.5.12/manifests/install.yaml"
```
**Expected:** The API validates the currently pinned manifests without applying changes. This is not a newer release or a true upgrade.

Read version-specific upgrade guides and complete upgrade-checklist.md.

## 2. Adopt an existing workload without prune
```bash
kubectl create namespace platform-adopt
kubectl apply -k senior/tenants/adoption
kubectl rollout status deployment/gitops-web -n platform-adopt --timeout=180s
for kind in project application; do
 sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" "sessions/29/adoption-$kind.yaml" | kubectl apply -f -
done
argocd app get adoption-web --refresh
argocd app diff adoption-web
argocd app sync adoption-web
argocd app wait adoption-web --health --sync --timeout 300
kubectl get deployment gitops-web -n platform-adopt -o yaml
```
**Expected:** `adoption-web` is Synced and Healthy, and the Deployment shows Argo CD tracking. Prune was not enabled.

Inspect the tracking annotation and document ownership. Keep this app for recovery or delete non-cascading plus its separate namespace before backup, documenting the choice.

## Advanced option: supported version transition

Use a separate disposable cluster and kubeconfig with a healthy baseline Application. Proceed only when the instructor supplies the verified baseline and target manifests, CLI binaries and a supported sequence from the version-specific guides. Do not substitute a guessed tag or upgrade the primary course cluster.

1. Record the baseline server/CLI and working app revision, export privately and validate recovery using Session 30's isolated procedure.
2. For each approved hop, use the disposable kubeconfig/context explicitly to server-side dry-run the supplied install manifest, then apply it as instructed by the release guide. Do not copy the baseline dry-run's force-conflicts flag into the real upgrade without reviewing ownership and the guide.
3. Wait for server, repository server and controller readiness; verify the running server version with the matching client. Check login, manifest rendering and project constraints, then sync a prepared harmless change and verify the new revision and workload readiness.
4. If a gate fails, stop and follow the approved recovery plan rather than assuming a downgrade is safe. Submit before/after versions and runtime evidence separately from the baseline dry-run. Delete only the disposable test cluster and privately remove the export after the exercise.

## Checkpoint
Submit dry-run output, tracking evidence, adoption diff and upgrade/rollback checklist.
