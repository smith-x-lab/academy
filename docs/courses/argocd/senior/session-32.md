---
title: "Enterprise platform capstone"
description: "Deliver a reviewed tenant release and demonstrate that policy constrains its scope."
prev: {"text":"31. GitOps as a platform service","link":"/courses/argocd/senior/session-31"}
next: false
---

# 32. Enterprise platform capstone

<LessonMeta course="argocd" id="32" />

## Learning objectives

- Deliver a reviewed tenant release and demonstrate that policy constrains its scope.
- Show a bounded fault recovery and a live alert that fires and resolves.
- Prove recovery with an isolated import and controlled sync of the recorded revision.

## Concepts

- **Connect controls to risks.** Prove tenant boundaries, reviewed source changes, and observable delivery rather than listing features.
- **Show real recovery.** Verify an isolated import and sync. Keep tabletop or architecture proposals separate from observations.
- **Document the limits.** A reviewable repository, runbook, and residual risk record help others reproduce the exercise.

## Hands-on lab

Deliver a tenant release and demonstrate a refused operation, release governance and bounded fault recovery. Fire and resolve a real scrape alert in Session 28 and verify an isolated import and controlled sync in Session 30.

<LabFiles course="argocd" id="32" />

### Before you start

- Use your learner repository and the dedicated senior cluster from the previous session. Verify the context and tenant baselines.
- Arrange an isolated disposable cluster for the recovery drill. If local resources are insufficient, schedule an instructor-hosted disposable run before hands-on sign-off.
- Production HA and an actual supported version transition are advanced exercises, not capstone requirements.

### 1. Ship a reviewed tenant-A release

Make an original tenant-A release; render and submit a PR with scope, review evidence and rollback plan. Deploy it and verify both tenants.

**Expected:** Tenant A reaches the reviewed revision and tenant B remains unchanged.

### 2. Prove tenant boundaries and release controls

Demonstrate Argo CD RBAC and Kubernetes authorization positive/negative results; show a forbidden tenant destination fails. Explain the design for external credentials, SSO and admission signature enforcement; these are design outcomes.

Demonstrate release policy or guarded prune behavior and a bounded fault/recovery observation. Record merge-to-healthy evidence.

### 3. Capture an alert firing and resolving

Run [Session 28](/courses/argocd/senior/session-28) and capture timestamps and scrape query results. A rule file, unit test or metric screenshot alone is not enough; notification delivery is not required.

**Expected:** The same alert is initially inactive, then firing, and finally resolved/inactive.

### 4. Prove recovery on an isolated cluster

Run [Session 30](/courses/argocd/senior/session-30) and show distinct contexts, restored project and application scope, a controlled sync at the recorded revision and a ready workload. Include measured recovery time and backup age.

**Expected:** An actual export/import into a fresh, isolated cluster restores delivery at the recorded revision. Git bootstrap and tabletop are separate evidence and do not meet this requirement.

### 5. Submit the evidence and clean up after grading

Provide PR links, sanitized output, observed limitations, architecture decision, tenant onboarding procedure, SLO/business cost model and platform contract. Do not submit secret values or backups.

```bash
bash senior/scripts/check-context.sh
k3d cluster delete gitops-senior
```
Stop port-forwards, use Session 30's cleanup for any recovery cluster you created, revoke optional test credentials, and retain Git history and course evidence.

## Evidence and reflection

### Verify your result

- Record the reviewed release, permission and policy results, and evidence the other tenant stayed unchanged.
- Provide timestamps and scrape evidence for a real firing and resolved alert, plus bounded fault and recovery observations.
- Show the isolated import, matching synced revision, and workload readiness. Include architecture, SLO and cost assumptions, and the service contract. Tabletop or Git bootstrap does not meet the hands-on restore requirement.

### Reflect

Which risk remains after your capstone, and what evidence or safeguard would reduce it?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="32" />

<LessonComplete course="argocd" id="32" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
