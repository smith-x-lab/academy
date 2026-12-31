# SmithX Academy

A standalone, extensible VitePress learning platform for practical technical courses. Argo CD is published with 32 sessions, 96 self-check questions and 54 hours. Docker is a draft scaffold for future content.

## GitHub home

Suggested repository: [smith-x-lab/academy](https://github.com/smith-x-lab/academy). Expected GitHub Pages URL after publication: https://smith-x-lab.github.io/academy/. The repository name is configurable if you choose a different one.

## Run locally

Node.js 26 LTS:

```bash
npm ci
npm run docs:dev
```

```bash
npm run docs:build
npm run docs:preview
```

## Repository structure

- content/courses/COURSE/ — course metadata, lesson data and setup
- labs/COURSE/ — executable lab files, README instructions and exercises
- docs/ — shared VitePress site and generated course pages
- scripts/ — course discovery, scaffolding, Markdown generation and validation
- .github/workflows/deploy-docs.yml — GitHub Pages

### Add a course

```bash
npm run course:new -- kubernetes "Kubernetes"
```

Create the lesson data and lab READMEs, set the course to published, build the site. Docker already has a draft directory. See [authoring](docs/getting-started/authoring.md).

## Argo CD learners

Read [course setup](content/courses/argocd/setup.md) and [lab README](labs/argocd/README.md). Local lab commands run from labs/argocd; the Argo CD Git source paths use the labs/argocd prefix because they are relative to the Git repository root. Do not run lab commands against production.
 
## Migration from the single-course project

The old apps, intermediate, senior and sessions directories have moved under labs/argocd. The lesson routes have moved under /courses/argocd; legacy routes redirect. Browser-based Argo CD progress is migrated on the same origin from the old storage key. If an existing fork contains learner changes, merge carefully and move those changes to the scoped directories rather than blindly replacing them. Existing live Argo CD Applications using old source paths must be updated before syncing; disable automation and review differences first. The project defaults to smith-x-lab/academy and automatically uses the actual GitHub repository in CI or when a GitHub remote is configured.

See [publishing](docs/getting-started/publishing.md).

## License

- **Code:** [Apache License 2.0](LICENSE) applies to original site code, scripts, workflows, lab manifests, and code examples, including examples embedded in lessons.
- **Course content:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-CONTENT) applies to original lessons, quizzes, course illustrations, and explanatory text, including lab instructions. When sharing or adapting this material, credit **SmithX Academy**, link to the source and the license, and indicate any changes.

Third-party material is not relicensed by this repository. Follow the applicable third-party terms and retain existing notices and source attribution.
