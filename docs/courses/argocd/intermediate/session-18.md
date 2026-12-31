---
title: "CI/CD integration"
description: "Render the Kustomize overlays before merging through a pull request."
prev: {"text":"17. Change control and promotion","link":"/courses/argocd/intermediate/session-17"}
next: {"text":"19. Observability, performance and maintenance","link":"/courses/argocd/intermediate/session-19"}
---

# 18. CI/CD integration

<LessonMeta course="argocd" id="18" />

## Learning objectives

- Render the Kustomize overlays before merging through a pull request.
- Verify the hosted check or document the local result when CI is unavailable.
- Distinguish pre-merge rendering checks from Argo CD and Kubernetes checks.

## Concepts

- **CI checks proposed changes.** The supplied workflow proves the overlays render non-empty manifests; it does not verify schema, admission, or runtime health.
- **Argo CD handles delivery.** A read-only render check needs no cluster credentials.
- **Build once, promote the digest.** Carry the same immutable image across environments rather than rebuilding it at each step.

## Hands-on lab

Run the local validation script, add the GitHub Actions workflow, create a branch and pull request, and observe the check before merge.

<LabFiles course="argocd" id="18" />

### Before you start

- Use your learner repository, with the dev, stage and prod overlays present and permission to open a PR.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

### 1. Validate locally and publish the workflow branch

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
### 2. Review the check and update local main

Open a PR to `main` and wait for the check. Review and merge if it succeeds.

**Expected:** The overlays render locally and, if Actions is enabled, the PR check passes. If Actions is not available, record the local output and explain the missing remote check. Update local `main` after merge:
```bash
git checkout main
git pull --ff-only
```
### 3. Identify additional production checks

Discuss branch protection, signed commits, schema validation and action pinning by SHA for production. Workflow needs no cluster credentials and does not run kubectl apply or argocd login.

## Evidence and reflection

### Verify your result

- Record the local render result and hosted PR check or explain why hosted CI was unavailable.
- Propose a validation gate that covers a failure this check would miss.

### Reflect

What can still fail during deployment even when the PR's render check is green?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="18" />

<LessonComplete course="argocd" id="18" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
