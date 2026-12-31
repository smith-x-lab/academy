---
title: "CI/CD integration"
description: "Validate manifests on a pull request; separate CI checks from cluster reconciliation."
prev: {"text":"17. Change control and promotion","link":"/courses/argocd/intermediate/session-17"}
next: {"text":"19. Observability, performance and maintenance","link":"/courses/argocd/intermediate/session-19"}
---

# 18. CI/CD integration

<LessonMeta course="argocd" id="18" />

## Learning objectives

Validate manifests on a pull request; separate CI checks from cluster reconciliation.

## Concepts

CI can render overlays, lint them, scan dependencies, run tests and validate expected changes before merge. Argo CD handles delivery separately. The supplied check only proves Kustomize renders non-empty output; schema, policy and admission validation need additional gates. A read-only workflow need not have cluster credentials. In a real application, build once and promote the same immutable image digest between environments.

## Hands-on lab

Run the local validation script, add the GitHub Actions workflow, create a branch and pull request, and observe the check before merge.

<LabFiles course="argocd" id="18" />

Start from the previous session; run in the disposable kind-gitops-mid cluster. Check context.

```bash
bash sessions/18/validate.sh
git checkout -b ci/validate-overlays
REPO_ROOT=$(git rev-parse --show-toplevel)
mkdir -p "$REPO_ROOT/.github/workflows"
cp sessions/18/gitops-validate.workflow.yaml "$REPO_ROOT/.github/workflows/argocd-validate.yaml"
git add "$REPO_ROOT/.github/workflows/argocd-validate.yaml"
git commit -m "ci: validate gitops overlay rendering"
git push -u origin ci/validate-overlays
```
Open PR to main and wait for check; review and merge if successful. If GitHub Actions is not allowed, provide local output and explain the missing remote check. Pull main afterward.
```bash
git checkout main
git pull --ff-only
```
Discuss branch protection, signed commits, schema validation and action pinning by SHA for production. Workflow needs no cluster credentials and does not run kubectl apply or argocd login.

## Evidence and reflection

Submit PR URL or offline output, validation result and proposed next gates.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="18" />

<LessonComplete course="argocd" id="18" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
- [Reference guide](https://academy.mlopsmena.com/en/guides/argo-cd/mid)
