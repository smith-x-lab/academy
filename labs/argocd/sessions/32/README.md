# Session 32: Enterprise platform capstone

**Goal:** Integrate tenant controls, release governance, observability and recovery procedures.

## Before you start

- Use your learner repository and the dedicated senior cluster from the previous session. Verify the context and tenant baselines.
- Arrange an isolated disposable cluster for the recovery drill. If local resources are insufficient, schedule an instructor-hosted disposable run before hands-on sign-off.
- Production HA and an actual supported version transition are advanced exercises, not capstone requirements.

## 1. Ship a reviewed tenant-A release

Make an original tenant-A release; render and submit a PR with scope, review evidence and rollback plan. Deploy it and verify both tenants.

**Expected:** Tenant A reaches the reviewed revision and tenant B remains unchanged.

## 2. Prove tenant boundaries and release controls

Demonstrate Argo CD RBAC and Kubernetes authorization positive/negative results; show a forbidden tenant destination fails. Explain the design for external credentials, SSO and admission signature enforcement; these are design outcomes.

Demonstrate release policy or guarded prune behavior and a bounded fault/recovery observation. Record merge-to-healthy evidence.

## 3. Capture an alert firing and resolving

Run [Session 28](../28/README.md) and capture timestamps and scrape query results. A rule file, unit test or metric screenshot alone is not enough; notification delivery is not required.

**Expected:** The same alert is initially inactive, then firing, and finally resolved/inactive.

## 4. Prove recovery on an isolated cluster

Run [Session 30](../30/README.md) and show distinct contexts, restored project and application scope, a controlled sync at the recorded revision and a ready workload. Include measured recovery time and backup age.

**Expected:** An actual export/import into a fresh, isolated cluster restores delivery at the recorded revision. Git bootstrap and tabletop are separate evidence and do not meet this requirement.

## 5. Submit the evidence and clean up after grading

Provide PR links, sanitized output, observed limitations, architecture decision, tenant onboarding procedure, SLO/business cost model and platform contract. Do not submit secret values or backups.

```bash
bash senior/scripts/check-context.sh
k3d cluster delete gitops-senior
```
Stop port-forwards, use Session 30's cleanup for any recovery cluster you created, revoke optional test credentials, and retain Git history and course evidence.

## Checkpoint
Submit Git repository and PR, architecture, policy tests, recovery evidence, SLO/dashboard plan and service contract.
