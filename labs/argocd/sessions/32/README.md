# Session 32: Enterprise platform capstone

**Goal:** Integrate tenant controls, release governance, observability and recovery procedures.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

## Final project
1. Make an original tenant-A release; render and submit a PR with scope, review evidence and rollback plan. Deploy it; verify tenant-B remains unchanged.
2. Demonstrate Argo CD RBAC and Kubernetes authorization positive/negative results; show a forbidden tenant destination fails. Explain design for external credentials, SSO and admission signature enforcement.
3. Demonstrate release policy or guarded prune behavior and a bounded fault/recovery observation. Record merge-to-healthy evidence and metric observations.
4. Submit architecture decision, tenant onboarding procedure, an SLO/business cost model and disaster-recovery record (distinguish actual restoration vs tabletop).
5. Provide PR links, sanitized output, observed limitations and platform contract. Do not submit secret values or backups.
## Cleanup after grading
```bash
bash senior/scripts/check-context.sh
kind delete cluster --name gitops-senior
```
Stop port-forwards, delete any recovery cluster if still present, revoke optional test credentials, retain Git history and course evidence.

## Checkpoint
Submit Git repository and PR, architecture, policy tests, recovery evidence, SLO/dashboard plan and service contract.
