# Argo CD Learning Path — lab repository
Thirty-two sessions across Fundamentals (01–08), Advanced GitOps (09–20), and Platform Engineering (21–32), with an evolving static web application. Follow [course setup](https://smith-x-lab.github.io/academy/courses/argocd/setup.html) to create a public SHA-1 learner repository. Argo CD pulls from its `main` branch; uncommitted local edits are invisible to it.

## Prerequisites
- Git and GitHub account, Docker, k3d, kubectl and Bash (Linux/macOS or WSL2). Session 01 shows how to install k3d and create the first cluster.
- Argo CD CLI matching the server release. Download the v3.5.12 binary for your OS from https://github.com/argoproj/argo-cd/releases/tag/v3.5.12 and verify it using the release checksums/signatures. The course uses v3.5.12, a patch release in the same minor series as the reference guide. Instructor should retest the selected release before delivery.
- Basic familiarity with Deployments, Services, ConfigMaps, Git commits and pushes.
- A disposable local cluster only. Do not run these labs in production.

After creating and pushing your SHA-1 learner repository, initialize your lab environment from that copy (replace OWNER and the repository name):
```bash
cd academy-labs/labs/argocd  # starting outside your learner clone
export REPO_URL="https://github.com/OWNER/academy-labs.git"
export ARGOCD_VERSION="v3.5.12"
```
Run the setup preflight before Session 01. Use the same terminal for exported variables or set them again. References to “your fork” mean your learner repository. GitHub authentication for pushes is separate from Argo CD read access.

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
Complete Session 08, keep your learner repository, and clean up the beginner cluster as instructed. Session 09 creates a new cluster with the same pinned version; `intermediate/base` is a clean snapshot of the beginner workload. If your copy lacks later tracks, obtain those files from the instructor or a separate upstream clone and commit them without overwriting your lab changes. Do not fetch the SHA-256 upstream into your SHA-1 copy.

## Level 3 handoff
Complete Session 20 and keep your learner repository; its cleanup is expected. Session 21 creates the senior cluster, uses the `intermediate/base` workload and adds tenant-specific overlays. If the senior files are missing, copy them from the instructor's materials or your separate upstream clone while preserving your earlier work. Keep using your learner repository's HTTPS URL.

From labs/argocd, beginner workload manifests are under apps/demo and intermediate manifests under intermediate/overlays, and senior tenant overlays under senior/tenants; Application and AppProject templates under sessions are not workload manifests. Never put credentials into Git. The VitePress site contains self-study lessons and quizzes; keep private learner evidence and real credentials outside the public repository.

## References
- https://argo-cd.readthedocs.io/en/stable/
- https://k3d.io/stable/

See the [repository license policy](../../README.md#license) for the licenses on SmithX Academy's original lab files and course materials. Third-party documentation retains its own terms.

Argo CD Application source paths are relative to the Git repository root and include labs/argocd/. Local kubectl and script paths are relative to labs/argocd.
