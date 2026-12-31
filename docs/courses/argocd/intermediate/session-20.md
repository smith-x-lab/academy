---
title: "Final project: multi-environment GitOps platform"
description: "Integrate environment overlays, generated applications, security boundaries and controlled release processes."
prev: {"text":"19. Observability, performance and maintenance","link":"/courses/argocd/intermediate/session-19"}
next: {"text":"21. Enterprise GitOps architecture","link":"/courses/argocd/senior/session-21"}
---

# 20. Final project: multi-environment GitOps platform

<LessonMeta course="argocd" id="20" />

## Learning objectives

Integrate environment overlays, generated applications, security boundaries and controlled release processes.

## Concepts

An effective GitOps system combines clear source ownership, rendered desired state, policy controls, automated reconciliation and measurable operational outcomes. A strong capstone demonstrates the same approved configuration through multiple environments, shows that unsafe operations are blocked, and documents how to diagnose and recover from an incident. Choose a design that can be defended, not simply a green dashboard.

## Hands-on lab

Deliver a reviewed release through three environments, demonstrate policy and recovery, and document an operational checklist.

<LabFiles course="argocd" id="20" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

### Capstone
1. Make a new website release in dev. Render and review it; promote the same release content to stage and prod using separate reviewed Git commits or PRs.
2. Verify one, two and three ready replicas, each Application healthy/synced at its intended revision, and website output in each namespace.
3. Confirm the ApplicationSet still owns stage/prod and the AppProject rejects a forbidden destination. Demonstrate ignored-field behavior or drift correction on dev.
4. Show an approved sync-window policy and controlled failure recovery. Restore any test changes.
5. Submit repo and PR links, sanitized screenshots, architecture diagram, permission matrix and runbook.
### Cleanup only after grading
The ApplicationSet deliberately preserves workloads if generated Applications are deleted. On the dedicated lab cluster, first delete the ApplicationSet, then inspect remaining applications and namespaces. Delete the standalone applications explicitly if present; destroy only your kind cluster:
```bash
kubectl delete applicationset gitops-web-environments -n argocd
argocd app list
argocd app delete gitops-web-dev --cascade
argocd app delete mid-shared --cascade
kind delete cluster --name gitops-mid
```
Stop any port-forwards, revoke any optional test credentials and keep Git history for later courses.




### Continue to Level 3
Keep your fork and Git history after cleanup. Begin [Session 21](/courses/argocd/senior/session-21) using the complete learning-path repository.

## Evidence and reflection

Submit repo/PR links, release evidence, architecture diagram, authorization matrix, incident and maintenance runbook.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="20" />

<LessonComplete course="argocd" id="20" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
