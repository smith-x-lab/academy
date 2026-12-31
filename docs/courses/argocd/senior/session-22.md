---
title: "High availability and failure modes"
description: "Classify control-plane outages and demonstrate recovery without destroying workloads."
prev: {"text":"21. Enterprise GitOps architecture","link":"/courses/argocd/senior/session-21"}
next: {"text":"23. Scaling and performance","link":"/courses/argocd/senior/session-23"}
---

# 22. High availability and failure modes

<LessonMeta course="argocd" id="22" />

## Learning objectives

Classify control-plane outages and demonstrate recovery without destroying workloads.

## Concepts

Delivery availability differs from workload availability. Interruption of rendering stops new desired-state evaluation; interruption of reconciliation delays sync and self-heal; interruption of API access affects operators. Existing healthy workloads may continue serving, although other dependencies can fail. Cache loss is normally recoverable, unlike durable-state loss. High availability also requires failure-domain placement and adequate dependent services.

## Hands-on lab

Execute bounded repo-server and controller fault drills on the disposable cluster, observe workload readiness, then restore replica counts.

<LabFiles course="argocd" id="22" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

Check the context and healthy baseline. In terminal A run the guarded drill:
```bash
bash senior/scripts/check-context.sh
bash sessions/22/fault-drill.sh repo
```
Type DRILL only on the disposable cluster. In terminal B, while component is stopped:
```bash
argocd app get team-a-web --refresh
kubectl --context kind-gitops-senior get deployment,pods -n platform-a
```
The refresh may fail, timeout or use cached information. Observe the distinction; no assurance of a specific error within 30 seconds. The drill restores replicas through a shell exit trap. If interrupted by a machine crash, use kubectl scale to restore the original count displayed by the instructor/observed baseline; then rollout status.
Repeat with `bash sessions/22/fault-drill.sh controller` and note status freshness. Wait for recovery and verify both apps. Compare the non-HA lab with official HA architecture; sketch independent node placement and Redis quorum, and write out-of-band recovery for a self-managed instance.

## Evidence and reflection

Submit an impact matrix, before/during/after evidence and a short incident update.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="22" />

<LessonComplete course="argocd" id="22" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
