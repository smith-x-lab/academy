---
title: "High availability and failure modes"
description: "Observe delivery and workload health during separate repository and controller outages."
prev: {"text":"21. Enterprise GitOps architecture","link":"/courses/argocd/senior/session-21"}
next: {"text":"23. Scaling and performance","link":"/courses/argocd/senior/session-23"}
---

# 22. High availability and failure modes

<LessonMeta course="argocd" id="22" />

## Learning objectives

- Observe delivery and workload health during separate repository and controller outages.
- Restore the lab components and verify reconciliation recovers.
- Distinguish a bounded single-instance outage drill from testing HA replica loss.

## Concepts

- **Delivery is not workload availability.** Rendering failures stop new desired-state evaluation. Controller outages delay reconciliation, and API outages affect operators. Existing workloads may continue serving.
- **Separate cache from durable state.** A cache can usually be rebuilt; durable state needs a recovery plan.
- **HA requires independent placement and dependencies.** The baseline drill stops a component in a non-HA cluster; it does not validate failover.

## Hands-on lab

Execute bounded repo-server and controller fault drills on the disposable non-HA cluster. Advanced option: on an instructor-provisioned HA cluster, remove one repo-server replica and verify delivery of a new revision.

<LabFiles course="argocd" id="22" />

### Before you start

- Use your learner repository and the dedicated senior cluster from Session 21. Confirm both tenant Applications are healthy.
- Keep two terminals ready: one for the guarded drill and one to observe Argo CD and running workloads.

### 1. Pause repo-server and compare status with workload readiness

Check the context and healthy baseline. In terminal A run the guarded drill:
```bash
bash senior/scripts/check-context.sh
bash sessions/22/fault-drill.sh repo
```
Type DRILL only on the disposable cluster. In terminal B, while component is stopped:
```bash
argocd app get team-a-web --refresh
kubectl --context k3d-gitops-senior get deployment,pods -n platform-a
```
**Expected:** The refresh may fail, time out, or use cached information while existing workloads continue running. There is no guaranteed error within 30 seconds.

### 2. Repeat with the controller and verify recovery

The drill restores replicas through a shell exit trap. If interrupted by a machine crash, use kubectl scale to restore the original count displayed by the instructor/observed baseline; then rollout status.
Repeat with `bash sessions/22/fault-drill.sh controller` and note status freshness. Wait for recovery and verify both apps.

**Expected:** After each drill, the affected component returns to its original replica count and both apps recover.

### 3. Sketch a production HA design

This is design work, not HA validation. Compare the non-HA lab with official HA architecture; sketch independent node placement and Redis quorum, and write out-of-band recovery for a self-managed instance.

**Advanced option (instructor-provisioned disposable HA cluster):** Do not use the scale-to-zero script to test HA. Use an explicitly selected separate context and verify at least two ready repo-server replicas on different nodes. Record the pod names and nodes; delete **one** named repo-server pod using that context. Force a hard refresh of the test Application and sync a prepared harmless Git change through a client pointed at that HA instance. Verify the new revision and workload readiness, record any failed or delayed requests and wait for the replacement pod. This tests repo-server replica loss, not node, Redis quorum or entire control-plane failover. Skip if a verified HA environment is unavailable; do not label the basic drill HA validation.

## Evidence and reflection

### Verify your result

- Record delivery and workload observations before, during, and after each drill, including the final replica counts.
- Write an incident update that states the observed impact and recovery. Report the optional HA replica-loss result separately, if run.

### Reflect

What evidence would show that a delivery outage did not interrupt traffic to an already running workload?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="22" />

<LessonComplete course="argocd" id="22" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
