# Argo CD course setup

Complete 32 sessions across Fundamentals, Advanced GitOps and Platform Engineering. Use the same repository fork and preserve Git history through all three levels.

## Prerequisites

- Git, GitHub account, a Docker-compatible runtime, kind, kubectl and Bash (Linux/macOS/WSL2).
- Argo CD CLI **v3.5.12**, matching the pinned lab server version. Verify your platform-specific binary from the [release page](https://github.com/argoproj/argo-cd/releases/tag/v3.5.12).
- Basic Kubernetes and Git knowledge; Python 3 with PyYAML for senior labs. Helm and a second cluster are optional.

::: danger Safety
These labs create and delete local Kubernetes resources and intentionally interrupt components at senior level. Check your context and use only the disposable cluster named by each level.
:::

## Clone your fork

Fork [smith-x-lab/academy](https://github.com/smith-x-lab/academy) to your personal GitHub account. Replace the example username and repo name with your actual fork; Argo CD must read the fork that you edit, not the upstream repository.

```bash
git clone https://github.com/YOUR-USER/academy.git
cd academy/labs/argocd
export REPO_URL="https://github.com/YOUR-USER/academy.git"
export ARGOCD_VERSION=v3.5.12
```

Run local commands from **labs/argocd**. Argo CD source paths in Application manifests and --path CLI flags are relative to the Git repository root, and include the labs/argocd prefix. Git commits and pushes from the lab directory still apply to the shared repository. If the repository name differs, use its actual URL and directory.

## Between levels

- Level 1: kind cluster gitops-course.
- Level 2: kind cluster gitops-mid; retain your fork and Git history, but create a clean cluster.
- Level 3: kind cluster gitops-senior; continue using the same application base and a fresh cluster.

<RepoAccess course="argocd" />

[Start Session 01](/courses/argocd/beginner/session-01)
