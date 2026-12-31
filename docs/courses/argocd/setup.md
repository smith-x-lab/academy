# Argo CD course setup

Complete 32 sessions across Fundamentals, Advanced GitOps and Platform Engineering. Use the same learner repository and preserve Git history through all three levels.

## Prerequisites

- Git, GitHub account, Docker, kubectl and Bash (Linux/macOS/WSL2). [Install k3d in Session 01](/courses/argocd/beginner/session-01).
- Argo CD CLI **v3.5.12**, matching the pinned lab server version. Verify your platform-specific binary from the [release page](https://github.com/argoproj/argo-cd/releases/tag/v3.5.12).
- Basic Kubernetes and Git knowledge; Python 3 with PyYAML for senior labs. Helm is optional. The intermediate capstone uses Docker Buildx and `jq`; hands-on senior sign-off requires access to a fresh, isolated recovery cluster.

::: danger Safety
These labs create and delete local Kubernetes resources and intentionally interrupt components at senior level. Check your context and use only the disposable cluster named by each level.
:::

## Create a learner repository

Use a **public SHA-1 Git repository you control** for the main labs. The academy upstream uses SHA-256, and a direct GitHub fork retains that object format. The pinned Argo CD v3.5.12 repo-server fails to list refs from the SHA-256 source (`pkt-line: no space after hash`). This concerns Git commit IDs, not container image digests.

If you already have a SHA-1 copy of the materials, keep using it. Otherwise, create a **new, empty** public GitHub repository (for example `academy-labs`), not a fork. Don't initialize it with a README or license. Set `REPO_URL` to your new repository's actual HTTPS URL:

```bash
git clone --single-branch --branch main https://github.com/smith-x-lab/academy.git academy-source
git init --initial-branch=main --object-format=sha1 academy-labs
git -C academy-source fast-export refs/heads/main | git -C academy-labs fast-import --quiet
git -C academy-labs reset --hard main
cd academy-labs
export REPO_URL="https://github.com/YOUR-USER/academy-labs.git"
git remote add origin "$REPO_URL"
```

The import preserves the tracked files and `main` history but changes commit IDs. If you aren't publishing a site, remove the academy's Pages workflow before the first push so your lab commits don't attempt a Pages deployment:

```bash
git rm .github/workflows/deploy-docs.yml
git commit -m "Remove academy Pages workflow from lab copy"
```

Then run:

```bash
git push -u origin main
cd labs/argocd
export ARGOCD_VERSION=v3.5.12
```

If the new remote rejects the push because of an object-format mismatch, use an instructor-provided empty SHA-1 repository instead. Keep private evidence and credentials out of the public repo. If you already did coursework in a SHA-256 clone, import `main` from that clone rather than upstream, and push to a **new** repository; don't force-push an existing fork. Later instructions that mention “your fork” mean your learner repository.

## Preflight

Run these commands before starting. If `docker info` fails, start Docker before creating a cluster in Session 01.

```bash
git --version
git rev-parse --show-object-format  # expected: sha1
GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c http.extraHeader= ls-remote --exit-code "$REPO_URL" refs/heads/main
git push --dry-run origin HEAD:refs/heads/main
docker info --format '{{.ServerVersion}}'
kubectl version --client
argocd version --client
kubectl config current-context
```

The remote `main` ID should be 40 characters; this checks Git access, not the live Argo CD connection. No current Kubernetes context is fine before Session 01. After you create the cluster, verify the lab context before every exercise. Session 03 checks the source from inside Argo CD by comparing and syncing the first Application.

Local commands run from **`labs/argocd`**. Argo CD source paths in Application manifests and `--path` arguments are relative to the Git repository root and include `labs/argocd`.

## Between levels

- Level 1: k3d cluster `gitops-course`; context `k3d-gitops-course`.
- Level 2: k3d cluster `gitops-mid`; context `k3d-gitops-mid`. Keep your learner repository and Git history.
- Level 3: k3d cluster `gitops-senior`; context `k3d-gitops-senior`. Use `gitops-senior-recovery` only for the isolated restore.

If you started with a different local cluster tool, keep your learner Git history and rerun the current level's bootstrap on a fresh k3d cluster. Do not rename an existing context and assume its workloads have migrated.

<RepoAccess course="argocd" />

[Start Session 01](/courses/argocd/beginner/session-01)
