---
title: "GitOps as a platform service"
description: "Define a service contract and automate mechanical review checks."
prev: {"text":"30. Disaster recovery and incident response","link":"/courses/argocd/senior/session-30"}
next: {"text":"32. Enterprise platform capstone","link":"/courses/argocd/senior/session-32"}
---

# 31. GitOps as a platform service

<LessonMeta course="argocd" id="31" />

## Learning objectives

Define a service contract and automate mechanical review checks.

## Concepts

A platform succeeds when teams can reliably use it with minimal bespoke interaction. Identify onboarding, version support, responsibilities, operational objectives and escalation. Automate mechanical checks but retain human judgment for architecture and risk. Argo CD delivers desired Kubernetes resources; CI constructs images, infrastructure tools build clusters, secret tools materialize secrets and rollout controllers can manage progressive traffic.

## Hands-on lab

Draft the platform contract, exercise positive and negative checks, and prepare a pull-request template. Map platform ownership and onboarding time.

<LabFiles course="argocd" id="31" />

Use your fork and the dedicated senior cluster. Start from previous session and verify context.

```bash
python3 -m pip show PyYAML
python3 sessions/31/review.py sessions/21
python3 sessions/31/review.py sessions/26
python3 sessions/31/review.py sessions/31
```
The last check is intentionally rejected by invalid-example.yaml; never apply it. Review the script's limitations: no full schema checks, no policy proof, no rendering, no dependency analysis. Add a dependency pinning plan and use the Level 2 workflow for render checks. Optional: copy sessions/31/pull-request-template.md to the Git repository root .github/pull_request_template.md and extend CI to run review.py on relevant app definition directories with a pinned PyYAML dependency. Do not apply or merge the negative fixture.
Complete platform-contract.md with a service objective, support model, cost allocation, release support, exception and escalation process. Time a fictional onboarding using Session 26, identify automation opportunities, compare when Flux or another service could be more appropriate. Explain boundaries between CI, Terraform, Argo CD, rollout controllers, secret operators and policy enforcement.

## Evidence and reflection

Submit contract, review evidence, onboarding checklist and boundaries of responsibility.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="31" />

<LessonComplete course="argocd" id="31" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/senior)
