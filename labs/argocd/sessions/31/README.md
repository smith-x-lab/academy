# Session 31: GitOps as a platform service

**Goal:** Define a service contract and automate mechanical review checks.

## Before you start

- Use your learner repository and the dedicated senior cluster from the previous session; verify the context. The review script itself reads local files.
- Python 3 and PyYAML are needed for the review checks. Do not apply or merge the deliberately invalid fixture.

## 1. Run the review against passing and failing examples

```bash
python3 -m pip show PyYAML
python3 sessions/31/review.py sessions/21
python3 sessions/31/review.py sessions/26
python3 sessions/31/review.py sessions/31
```
**Expected:** The Session 21 and 26 checks pass. The Session 31 check intentionally rejects `invalid-example.yaml`; never apply or merge it.

## 2. Decide what to automate in CI

Review the script's limitations: no full schema checks, no policy proof, no rendering, no dependency analysis. Add a dependency pinning plan and use the Level 2 workflow for render checks. Optional: copy sessions/31/pull-request-template.md to the Git repository root .github/pull_request_template.md and extend CI to run review.py on relevant app definition directories with a pinned PyYAML dependency.

## 3. Write the platform service contract

Complete platform-contract.md with a service objective, support model, cost allocation, release support, exception and escalation process. Time a fictional onboarding using Session 26, identify automation opportunities, compare when Flux or another service could be more appropriate. Explain boundaries between CI, Terraform, Argo CD, rollout controllers, secret operators and policy enforcement.

## Checkpoint
Submit contract, review evidence, onboarding checklist and boundaries of responsibility.
