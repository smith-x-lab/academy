---
title: "Upgrades and migrations"
description: "Dry-run the pinned install manifest and identify what the result does not prove."
prev: {"text":"28. Observability, SLOs and cost","link":"/courses/argocd/senior/session-28"}
next: {"text":"30. Disaster recovery and incident response","link":"/courses/argocd/senior/session-30"}
---

# 29. Upgrades and migrations

<LessonMeta course="argocd" id="29" />

## Learning objectives

- Dry-run the pinned install manifest and identify what the result does not prove.
- Adopt an existing workload without prune and verify ownership and readiness.
- Define validation and recovery gates for a supported version transition.

## Concepts

- **Dry-run is not an upgrade.** It checks some admission behavior but does not validate a running version transition.
- **Adopt before pruning.** Inspect the existing workload and diff, then confirm tracking, reconciliation, and readiness.
- **Verify upgrade hops.** Read intervening guides and verify releases. A live transition requires a separate disposable environment, an approved target, and a recovery plan.

## Hands-on lab

Dry-run the current pinned manifest and adopt an unmanaged workload without prune. Advanced option: exercise an instructor-verified version transition on a separate disposable cluster.

<LabFiles course="argocd" id="29" />

### Before you start

- Use your learner repository and the dedicated senior cluster with the pinned Argo CD installation.
- Have `REPO_URL` set to your learner repository for the adoption templates. An actual upgrade is a separate advanced exercise.

### 1. Dry-run the pinned installation

```bash
bash senior/scripts/check-context.sh
kubectl apply --server-side --force-conflicts --dry-run=server -n argocd -f "https://raw.githubusercontent.com/argoproj/argo-cd/v3.5.12/manifests/install.yaml"
```
**Expected:** The API validates the currently pinned manifests without applying changes. This is not a newer release or a true upgrade.

Read version-specific upgrade guides and complete upgrade-checklist.md.

### 2. Adopt an existing workload without prune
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

### Advanced option: supported version transition

Use a separate disposable cluster and kubeconfig with a healthy baseline Application. Proceed only when the instructor supplies the verified baseline and target manifests, CLI binaries and a supported sequence from the version-specific guides. Do not substitute a guessed tag or upgrade the primary course cluster.

1. Record the baseline server/CLI and working app revision, export privately and validate recovery using Session 30's isolated procedure.
2. For each approved hop, use the disposable kubeconfig/context explicitly to server-side dry-run the supplied install manifest, then apply it as instructed by the release guide. Do not copy the baseline dry-run's force-conflicts flag into the real upgrade without reviewing ownership and the guide.
3. Wait for server, repository server and controller readiness; verify the running server version with the matching client. Check login, manifest rendering and project constraints, then sync a prepared harmless change and verify the new revision and workload readiness.
4. If a gate fails, stop and follow the approved recovery plan rather than assuming a downgrade is safe. Submit before/after versions and runtime evidence separately from the baseline dry-run. Delete only the disposable test cluster and privately remove the export after the exercise.

## Evidence and reflection

### Verify your result

- Record the dry-run output, adoption diff, tracking metadata, and workload readiness with prune off.
- Provide your upgrade and recovery gates. If you ran the advanced exercise, record running versions and delivery results separately.

### Reflect

Which risk becomes visible only after a real version transition, not during admission dry-run?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="29" />

<LessonComplete course="argocd" id="29" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
