# Shared repository

One repository hosts a growing catalog of technology courses. Each course has independently scoped documentation, lesson metadata, lab code and progress.

<RepoAccess />

```text
academy/
├── content/courses/
│   ├── argocd/             # Published course metadata, lessons, setup
│   └── docker/             # Draft, awaiting content
├── labs/
│   ├── argocd/             # Apps, overlays, platform code, 32 session labs
│   └── docker/             # Reserved for future Docker exercises
├── docs/
│   ├── .vitepress/         # Shared site configuration and Vue components
│   ├── courses/           # Generated website pages
│   └── getting-started/
├── scripts/               # Generic course scaffold, generation and validation
└── .github/workflows/     # Site deployment
```

## Working on a course

Clone your fork, read its setup page, and work from the appropriate labs/COURSE directory. The repository root is used for VitePress commands. Course-specific lab instructions may also refer to paths relative to the Git repository root (for example, Argo CD Application source paths). Never commit credentials or private exercise evidence.

[Argo CD setup](/courses/argocd/setup)
