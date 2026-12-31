# Session 20: Final project: multi-environment GitOps platform

**Goal:** Integrate environment overlays, generated applications, security boundaries and controlled release processes.

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

## Capstone
1. Make a new website release in dev. Render and review it; promote the same release content to stage and prod using separate reviewed Git commits or PRs.
2. Verify one, two and three ready replicas, each Application healthy/synced at its intended revision, and website output in each namespace.
3. Confirm the ApplicationSet still owns stage/prod and the AppProject rejects a forbidden destination. Demonstrate ignored-field behavior or drift correction on dev.
4. Show an approved sync-window policy and controlled failure recovery. Restore any test changes.
5. Submit repo and PR links, sanitized screenshots, architecture diagram, permission matrix and runbook.
## Cleanup only after grading
The ApplicationSet deliberately preserves workloads if generated Applications are deleted. On the dedicated lab cluster, first delete the ApplicationSet, then inspect remaining applications and namespaces. Delete the standalone applications explicitly if present; destroy only your kind cluster:
```bash
kubectl delete applicationset gitops-web-environments -n argocd
argocd app list
argocd app delete gitops-web-dev --cascade
argocd app delete mid-shared --cascade
kind delete cluster --name gitops-mid
```
Stop any port-forwards, revoke any optional test credentials and keep Git history for later courses.

## Checkpoint
Submit repo/PR links, release evidence, architecture diagram, authorization matrix, incident and maintenance runbook.

## Continue to Level 3
Keep your fork and Git history after cleanup. Begin [Session 21](../21/README.md) using the complete learning-path repository.
