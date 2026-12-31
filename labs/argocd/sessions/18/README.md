# Session 18: CI/CD integration

**Goal:** Validate manifests on a pull request; separate CI checks from cluster reconciliation.

Start from the previous session. Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.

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

## Checkpoint
Submit PR URL or offline output, validation result and proposed next gates.
