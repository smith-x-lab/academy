# Argo CD Learning Path — lab repository
Thirty-two sessions across Fundamentals (01–08), Advanced GitOps (09–20), and Platform Engineering (21–32), with an evolving static web application. Fork the academy repository (planned upstream: https://github.com/smith-x-lab/academy), clone **your fork**, and work on its main branch. Argo CD pulls from your fork; uncommitted local edits are invisible to it.

## Prerequisites
- Git and GitHub account, Docker-compatible runtime, kind, kubectl, Bash (Linux/macOS or WSL2).
- Argo CD CLI matching the server release. Download the v3.5.12 binary for your OS from https://github.com/argoproj/argo-cd/releases/tag/v3.5.12 and verify it using the release checksums/signatures. The course uses v3.5.12, a patch release in the same minor series as the reference guide. Instructor should retest the selected release before delivery.
- Basic familiarity with Deployments, Services, ConfigMaps, Git commits and pushes.
- A disposable local cluster only. Do not run these labs in production.

Initialize your clone and environment (replace OWNER with your actual GitHub username):
```bash
git clone https://github.com/OWNER/academy.git
cd academy/labs/argocd
export REPO_URL="https://github.com/OWNER/academy.git"
export ARGOCD_VERSION="v3.5.12"
```
Run each subsequent lab from this Argo CD lab directory, in order. Use the same terminal for exported variables or set them again. If your fork has another name, use its actual URL. GitHub authentication for pushes is separate from Argo CD read access. Configure Git before class.

| Session | Lab |
|---|---|
| 01 | [GitOps and Argo CD concepts](sessions/01/README.md) |
| 02 | [Installation and configuration](sessions/02/README.md) |
| 03 | [Deploy your first Application](sessions/03/README.md) |
| 04 | [Declarative Application and Git changes](sessions/04/README.md) |
| 05 | [Automated synchronization and drift](sessions/05/README.md) |
| 06 | [Rollback and recovery](sessions/06/README.md) |
| 07 | [Repositories and AppProjects](sessions/07/README.md) |
| 08 | [Troubleshooting and final project](sessions/08/README.md) |
| 09 | [Reconciliation architecture](sessions/09/README.md) |
| 10 | [Diffing and resource ownership](sessions/10/README.md) |
| 11 | [Advanced sync strategies](sessions/11/README.md) |
| 12 | [Hooks, waves and health checks](sessions/12/README.md) |
| 13 | [Sources and manifest rendering](sessions/13/README.md) |
| 14 | [ApplicationSets and app-of-apps](sessions/14/README.md) |
| 15 | [Projects, RBAC and access control](sessions/15/README.md) |
| 16 | [Secrets and source integrity](sessions/16/README.md) |
| 17 | [Change control and promotion](sessions/17/README.md) |
| 18 | [CI/CD integration](sessions/18/README.md) |
| 19 | [Observability, performance and maintenance](sessions/19/README.md) |
| 20 | [Final project: multi-environment GitOps platform](sessions/20/README.md) |
| 21 | [Enterprise GitOps architecture](sessions/21/README.md) |
| 22 | [High availability and failure modes](sessions/22/README.md) |
| 23 | [Scaling and performance](sessions/23/README.md) |
| 24 | [Security and trust model](sessions/24/README.md) |
| 25 | [Secrets and software supply chain](sessions/25/README.md) |
| 26 | [Multi-tenancy and onboarding](sessions/26/README.md) |
| 27 | [Governance and change control](sessions/27/README.md) |
| 28 | [Observability, SLOs and cost](sessions/28/README.md) |
| 29 | [Upgrades and migrations](sessions/29/README.md) |
| 30 | [Disaster recovery and incident response](sessions/30/README.md) |
| 31 | [GitOps as a platform service](sessions/31/README.md) |
| 32 | [Enterprise platform capstone](sessions/32/README.md) |

## Level 2 handoff
Complete Session 08, keep your fork, and clean up the beginner cluster as instructed. Session 09 bootstraps a new cluster with the same pinned version; intermediate/base is a clean snapshot of the beginner workload. Existing apps/demo files and session URLs remain unchanged. For existing forks, merge the instructor’s new files while retaining your own Level 1 work. If the original upstream repository already has the combined materials, update your fork using GitHub Sync fork or fetch and merge upstream/main. Resolve any conflicts by retaining your own apps/demo changes and accepting the new intermediate/ and sessions/09–20 files. Commit and push before starting Session 09.

## Level 3 handoff
Complete Session 20 and keep your fork; its clean-up is expected. Session 21 creates the senior cluster, uses the intermediate/base workload and adds tenant-specific overlays. Update your fork with the senior directory and sessions/21–32 while preserving your previous work. Use the actual name of your fork and its HTTPS URL.

From labs/argocd, beginner workload manifests are under apps/demo and intermediate manifests under intermediate/overlays, and senior tenant overlays under senior/tenants; Application and AppProject templates under sessions are not workload manifests. Never put credentials into Git. The VitePress site contains self-study lessons and quizzes; keep private learner evidence and real credentials outside the public repository.

## References
- https://academy.mlopsmena.com/en/guides/argo-cd/beginner (course inspiration)
- https://academy.mlopsmena.com/en/guides/argo-cd/mid (intermediate course inspiration)
- https://academy.mlopsmena.com/en/guides/argo-cd/senior (senior course inspiration)
- https://argo-cd.readthedocs.io/en/stable/
- https://kind.sigs.k8s.io/docs/user/quick-start/

These are independently written course exercises. Review the code licensing choice before publishing; no license has been selected on your behalf.

Argo CD Application source paths are relative to the Git repository root and include labs/argocd/. Local kubectl and script paths are relative to labs/argocd.
