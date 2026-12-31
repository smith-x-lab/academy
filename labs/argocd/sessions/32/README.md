# Session 32: Enterprise platform capstone

**Goal:** Integrate tenant controls, release governance, observability and recovery procedures.

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

## Final project
1. Make an original tenant-A release; render and submit a PR with scope, review evidence and rollback plan. Deploy it; verify tenant-B remains unchanged.
2. Demonstrate Argo CD RBAC and Kubernetes authorization positive/negative results; show a forbidden tenant destination fails. Explain design for external credentials, SSO and admission signature enforcement.
3. Demonstrate release policy or guarded prune behavior and a bounded fault/recovery observation. Record merge-to-healthy evidence. Run [Session 28](../28/README.md) and show the same alert inactive, firing, then resolved/inactive with timestamps and scrape query results. A rule file, unit test or metric screenshot alone is not enough; notification delivery is not required.
4. Run [Session 30](../30/README.md) and prove an actual export/import into a fresh, isolated cluster. Show distinct contexts, restored project and application scope, a controlled sync at the recorded revision and a ready workload. Include the measured recovery time and backup age. Git bootstrap and tabletop are separate evidence and do not meet this requirement. If local resources are insufficient, schedule an instructor-hosted disposable run before hands-on sign-off.
5. Provide PR links, sanitized output, observed limitations, architecture decision, tenant onboarding procedure, SLO/business cost model and platform contract. Do not submit secret values or backups. Production HA and an actual supported version transition are advanced exercises, not capstone requirements.
## Cleanup after grading
```bash
bash senior/scripts/check-context.sh
k3d cluster delete gitops-senior
```
Stop port-forwards, use Session 30's cleanup for any recovery cluster you created, revoke optional test credentials, and retain Git history and course evidence.

## Checkpoint
Submit Git repository and PR, architecture, policy tests, recovery evidence, SLO/dashboard plan and service contract.
