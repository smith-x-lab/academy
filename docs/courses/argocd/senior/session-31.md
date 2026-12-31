---
title: "GitOps as a platform service"
description: "Draft a platform service contract that defines ownership and escalation."
prev: {"text":"30. Disaster recovery and incident response","link":"/courses/argocd/senior/session-30"}
next: {"text":"32. Enterprise platform capstone","link":"/courses/argocd/senior/session-32"}
---

# 31. GitOps as a platform service

<LessonMeta course="argocd" id="31" />

## Learning objectives

- Draft a platform service contract that defines ownership and escalation.
- Demonstrate a passing and a failing mechanical review check.
- Identify onboarding and review decisions that still need human judgment.

## Concepts

- **Make the contract usable.** Specify onboarding, version support, responsibilities, service objectives, and escalation.
- **Automate mechanical rules.** Keep architectural judgment and risk acceptance in human review.
- **Set tool boundaries.** Argo CD delivers desired resources; other tools build images and clusters, materialize secrets, or manage progressive traffic.

## Hands-on lab

Draft the platform contract, run passing and failing checks, and map ownership and onboarding time. Optionally add the supplied pull-request template to your learner repository.

<LabFiles course="argocd" id="31" />

### Before you start

- Use your learner repository and the dedicated senior cluster from the previous session; verify the context. The review script itself reads local files.
- Python 3 and PyYAML are needed for the review checks. Do not apply or merge the deliberately invalid fixture.

### 1. Run the review against passing and failing examples

```bash
python3 -m pip show PyYAML
python3 sessions/31/review.py sessions/21
python3 sessions/31/review.py sessions/26
python3 sessions/31/review.py sessions/31
```
**Expected:** The Session 21 and 26 checks pass. The Session 31 check intentionally rejects `invalid-example.yaml`; never apply or merge it.

### 2. Decide what to automate in CI

Review the script's limitations: no full schema checks, no policy proof, no rendering, no dependency analysis. Add a dependency pinning plan and use the Level 2 workflow for render checks. Optional: copy sessions/31/pull-request-template.md to the Git repository root .github/pull_request_template.md and extend CI to run review.py on relevant app definition directories with a pinned PyYAML dependency.

### 3. Write the platform service contract

Complete platform-contract.md with a service objective, support model, cost allocation, release support, exception and escalation process. Time a fictional onboarding using Session 26, identify automation opportunities, compare when Flux or another service could be more appropriate. Explain boundaries between CI, Terraform, Argo CD, rollout controllers, secret operators and policy enforcement.

## Evidence and reflection

### Verify your result

- Provide the service contract and onboarding checklist with owners and escalation rules.
- Record a passing and failing check and identify what still requires human review. If you added the optional PR template, include it in your evidence.

### Reflect

Which review decision would you keep manual even if the PR passes every mechanical check?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="31" />

<LessonComplete course="argocd" id="31" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
