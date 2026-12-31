---
title: "Repositories and AppProjects"
description: "Configure an AppProject that permits the learner repository and demo namespace."
prev: {"text":"06. Rollback and recovery","link":"/courses/argocd/beginner/session-06"}
next: {"text":"08. Troubleshooting and final project","link":"/courses/argocd/beginner/session-08"}
---

# 07. Repositories and AppProjects

<LessonMeta course="argocd" id="07" />

## Learning objectives

- Configure an AppProject that permits the learner repository and demo namespace.
- Demonstrate that the project rejects an Application targeting a forbidden namespace without syncing it.
- Distinguish credentials for reading a repository from AppProject rules that constrain an Application.

## Concepts

- **Repository credentials** answer whether Argo CD can read a private source. Store any token in Argo CD, not Git. For the optional exercise, scope it to one disposable repository with read-only access.
- **AppProject policy** answers whether an Application may use a source, deploy to a destination, or manage certain resource kinds. It is separate from repository authentication and user-level RBAC.

![Repository credentials let Argo CD read a private source. The AppProject separately checks whether the application's source, destination, and resource types are allowed.](/visuals/argocd-101/session-07.svg)

*In the lab, a repository can be readable while the AppProject still rejects the wrong destination namespace.*

## Hands-on lab

Move the demo Application into a restricted project and try to register a forbidden destination. The private repository connection is optional.

<LabFiles course="argocd" id="07" />

### Before you start

- `gitops-web` is recovered after [Session 06](/courses/argocd/beginner/session-06). Use `k3d-gitops-course` and its local Argo CD login.
- `REPO_URL` is your learner repository's HTTPS URL. The required exercise uses the public repository; no private credential is needed.

### 1. Move the Application into a restricted project

Apply the project template with your own repository URL:

```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/07/project.yaml | kubectl apply -f -
argocd app set gitops-web --project course
argocd app get gitops-web
```
**Expected:** `gitops-web` is in project `course` and still targets `gitops-demo`.

### 2. Test a forbidden destination

Try registering a separate Application for namespace `forbidden` without changing `gitops-web`:

```bash
argocd app create blocked-example --project course --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace forbidden
```

**Expected:** Creation is rejected or Argo CD reports an `InvalidSpecError`. Only if the test record was created, inspect it and delete it without cascading:

```bash
argocd app get blocked-example
argocd app delete blocked-example --cascade=false
```

Do not sync `blocked-example` or enable automation on it.

### Optional: Connect a disposable private repository

1. Create a separate disposable private GitHub repository in your own account and add a README.
2. In the local Argo CD UI, open **Settings → Repositories → Connect Repo**, choose HTTPS, and enter its URL, your GitHub username, and a short-lived fine-grained token with read-only **Contents** access to only that repository.
3. Confirm the connection succeeds. Do not export the credential.
4. Remove the connection in Argo CD and revoke the token in GitHub. The course Application continues to use the public learner repository.

## Evidence and reflection

### Verify your result

- Record the sanitized AppProject rules and confirm `gitops-web` belongs to `course` with its intended destination.
- Save the rejection or `InvalidSpecError` for the forbidden namespace. Do not sync the test Application.
- If you tried the private connection, record the successful connection and removal, not the credential.

### Reflect

Why would valid credentials for a private repository not solve a destination denied by the AppProject?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="07" />

<LessonComplete course="argocd" id="07" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
