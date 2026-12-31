# Session 18: CI/CD integration

**Goal:** Validate manifests on a pull request; separate CI checks from cluster reconciliation.

## Before you start

- Use your learner repository, with the dev, stage and prod overlays present and permission to open a PR.
- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

## 1. Validate locally and publish the workflow branch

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
## 2. Review the check and update local main

Open a PR to `main` and wait for the check. Review and merge if it succeeds.

**Expected:** The overlays render locally and, if Actions is enabled, the PR check passes. If Actions is not available, record the local output and explain the missing remote check. Update local `main` after merge:
```bash
git checkout main
git pull --ff-only
```
## 3. Identify additional production checks

Discuss branch protection, signed commits, schema validation and action pinning by SHA for production. Workflow needs no cluster credentials and does not run kubectl apply or argocd login.

## Checkpoint
Submit PR URL or offline output, validation result and proposed next gates.
