---
title: "Hooks, waves and health checks"
description: "Run a prerequisite gate and an HTTP check in the appropriate hook phases."
prev: {"text":"11. Advanced sync strategies","link":"/courses/argocd/intermediate/session-11"}
next: {"text":"13. Sources and manifest rendering","link":"/courses/argocd/intermediate/session-13"}
---

# 12. Hooks, waves and health checks

<LessonMeta course="argocd" id="12" />

## Learning objectives

- Run a prerequisite gate and an HTTP check in the appropriate hook phases.
- Use waves to order resources within a sync phase.
- Evaluate a custom health function offline when the CLI supports it.

## Concepts

- **Phases precede waves.** PreSync checks prerequisites and PostSync tests a healthy deployment. Waves order resources within a phase.
- **Inspect hook results.** A failed hook can halt or fail the operation. Set cleanup rules for Jobs that run repeatedly.
- **Check runtime health separately.** Argo CD uses built-in health checks and can use Lua for additional kinds. The offline fixture does not install a CRD.

## Hands-on lab

Add a preflight Job, a wave for website content and a PostSync HTTP check. Test an offline custom health function on a fixture.

<LabFiles course="argocd" id="12" />

### Before you start

- Auto-sync is disabled for the dev Application after Session 11.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Add rollout hooks and sync the dev overlay

Copy preflight.yaml, verify.yaml and wave-patch.yaml from sessions/12 to intermediate/overlays/dev. Add both Job files to the resources list and wave-patch.yaml to patches (use the same path syntax as release.yaml).
```bash
kubectl kustomize intermediate/overlays/dev
git add intermediate/overlays/dev
git commit -m "lab: add rollout gates"
git push origin main
argocd app get gitops-web-dev --refresh
argocd app sync gitops-web-dev
argocd app wait gitops-web-dev --health --sync --timeout 300
argocd app history gitops-web-dev
```
In another terminal, start `kubectl get jobs -n mid-dev -w`, then repeat the sync.

**Expected:** The hooks run again and successful Jobs are intentionally cleaned up.

### 2. Compare health results offline
Test the Lua check against a fixture offline (do not install the example custom resource):
```bash
argocd admin settings resource-overrides health sessions/12/health-fixture.yaml --argocd-cm-path sessions/12/health-cm.yaml
```
Change the local fixture's ready value to false to compare output, then restore it. No cluster-wide custom health config is needed.

### 3. Remove the lab hooks before proceeding

Remove the two Job files and wave patch entries from the dev overlay, commit/push and sync before later lessons.

## Evidence and reflection

### Verify your result

- Record the hook operation results and the wave annotation for the website content.
- Record the offline health-check output or explain why that CLI command was unavailable.

### Reflect

Why can't a low wave number make a PostSync Job run before a PreSync Job?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="12" />

<LessonComplete course="argocd" id="12" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
