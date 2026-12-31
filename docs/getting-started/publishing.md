# Publish the academy

Run these commands from the Git repository root with Node.js 22 or later:

```bash
npm ci
npm run docs:dev
```

Production build and preview:

```bash
npm run docs:build
npm run docs:preview
```

## GitHub Pages

The deployment workflow builds on pull requests and deploys from main after GitHub Pages is configured to use GitHub Actions.

1. Create a repository named academy in the [smith-x-lab organization](https://github.com/smith-x-lab), or choose another name. Commit the source project into that repository.
2. In Settings → Pages, choose GitHub Actions as the source.
3. Push to main or run **Deploy documentation** manually.
4. Open the resulting Pages URL (expected: https://smith-x-lab.github.io/academy/ if the repository is named academy).

Course links default to smith-x-lab/academy and automatically use the GitHub remote / Actions repository when configured. Set DOCS_BASE to / for a custom domain or root site; otherwise GitHub Actions derives the repository subpath. DOCS_REPOSITORY and DOCS_BRANCH optionally override source links.

## Maintain content

Edit metadata in content/courses and source in labs. Run npm run docs:sync to regenerate the site Markdown and file manifest, then npm run docs:build to validate. All courses share one site configuration and release workflow. The static output is docs/.vitepress/dist.

Learner quiz answers are self-study content; progress is stored in the browser, not a shared database. [Official VitePress deployment guidance](https://vitepress.dev/guide/deploy).
