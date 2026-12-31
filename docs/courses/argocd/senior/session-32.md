---
title: "Enterprise platform capstone"
description: "Integrate tenant controls, release governance, observability and recovery procedures."
prev: {"text":"31. GitOps as a platform service","link":"/courses/argocd/senior/session-31"}
next: false
---

# 32. Enterprise platform capstone

<LessonMeta course="argocd" id="32" />

## Learning objectives

Integrate tenant controls, release governance, observability and recovery procedures.

## Concepts

A platform engineering capstone should connect each architectural decision to a measurable failure or risk. Demonstrate tenant boundaries, controlled source changes, an observable delivery process and recovery under realistic constraints. Distinguish verified evidence from proposals and identify residual risks. A reviewable repository and runbook matter more than the number of features enabled.

## Hands-on lab

Deliver a tenant release, prove a refused operation, complete a failure drill, show observability and explain recovery plus the platform contract.

<LabFiles course="argocd" id="32" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

### Final project
1. Make an original tenant-A release; render and submit a PR with scope, review evidence and rollback plan. Deploy it; verify tenant-B remains unchanged.
2. Demonstrate Argo CD RBAC and Kubernetes authorization positive/negative results; show a forbidden tenant destination fails. Explain design for external credentials, SSO and admission signature enforcement.
3. Demonstrate release policy or guarded prune behavior and a bounded fault/recovery observation. Record merge-to-healthy evidence and metric observations.
4. Submit architecture decision, tenant onboarding procedure, an SLO/business cost model and disaster-recovery record (distinguish actual restoration vs tabletop).
5. Provide PR links, sanitized output, observed limitations and platform contract. Do not submit secret values or backups.
### Cleanup after grading
```bash
bash senior/scripts/check-context.sh
kind delete cluster --name gitops-senior
```
Stop port-forwards, delete any recovery cluster if still present, revoke optional test credentials, retain Git history and course evidence.

## Evidence and reflection

Submit Git repository and PR, architecture, policy tests, recovery evidence, SLO/dashboard plan and service contract.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="32" />

<LessonComplete course="argocd" id="32" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
