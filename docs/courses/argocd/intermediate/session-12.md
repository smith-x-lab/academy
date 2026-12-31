---
title: "Hooks, waves and health checks"
description: "Order deployments using hook phases and waves; test a health-check function without applying a CRD."
prev: {"text":"11. Advanced sync strategies","link":"/courses/argocd/intermediate/session-11"}
next: {"text":"13. Sources and manifest rendering","link":"/courses/argocd/intermediate/session-13"}
---

# 12. Hooks, waves and health checks

<LessonMeta course="argocd" id="12" />

## Learning objectives

Order deployments using hook phases and waves; test a health-check function without applying a CRD.

## Concepts

Hooks run around the normal sync. PreSync can verify prerequisites; PostSync can test a healthy deployment. A failed gate should halt the intended rollout or mark its operation unsuccessful. Waves order resources within a phase; they do not override the order of phases. Declare cleanup rules for recurring Jobs. Argo CD uses built-in health checks for common resources and Lua for additional kinds; distinguish successful sync from healthy runtime.

## Hands-on lab

Add a preflight Job, a wave for website content and a PostSync HTTP check. Test an offline custom health function on a fixture.

<LabFiles course="argocd" id="12" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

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
In another terminal watch `kubectl get jobs -n mid-dev -w`; successful Jobs are intentionally cleaned up. Sync again to demonstrate repeatability.
Test the Lua check against a fixture offline (do not install the example custom resource):
```bash
argocd admin settings resource-overrides health sessions/12/health-fixture.yaml --argocd-cm-path sessions/12/health-cm.yaml
```
Change the local fixture's ready value to false to compare output, then restore it. No cluster-wide custom health config is needed. Remove the two Job files and wave patch entries from the dev overlay, commit/push and sync before later lessons.

## Evidence and reflection

Submit hook history, wave annotations and the custom health test result or reason for unavailable CLI.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="12" />

<LessonComplete course="argocd" id="12" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
