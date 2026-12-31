---
title: "Repositories and AppProjects"
description: "Connect a private Git source securely; restrict allowed source and destination; diagnose an invalid project request."
prev: {"text":"06. Rollback and recovery","link":"/courses/argocd/beginner/session-06"}
next: {"text":"08. Troubleshooting and final project","link":"/courses/argocd/beginner/session-08"}
---

# 07. Repositories and AppProjects

<LessonMeta course="argocd" id="07" />

## Learning objectives

Connect a private Git source securely; restrict allowed source and destination; diagnose an invalid project request.

## Concepts

Repository credentials grant read access to private source files. Store credentials in Argo CD rather than committing a token in a manifest. Use a separate disposable private repository and a read-only credential limited to that repository. An AppProject defines acceptable sources, destination namespaces and resource policies; the default project is intentionally broad. Project restrictions are distinct from user RBAC and should be tailored to team boundaries.

![Repository credentials let Argo CD read a private source. The AppProject separately checks whether the application's source, destination, and resource types are allowed.](/visuals/argocd-101/session-07.svg)

*In the lab, a repository can be readable while the AppProject still rejects the wrong destination namespace.*

## Hands-on lab

Apply an AppProject allowing only your fork and the demo namespace. Move the Application into the project. Demonstrate rejection of a wrong destination using local validation and connect a separate private test repository if available.

<LabFiles course="argocd" id="07" />

Start from the previous session. See the [root setup](/courses/argocd/setup).

### Restrict the Application
```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/07/project.yaml | kubectl apply -f -
argocd app set gitops-web --project course
argocd app get gitops-web
```
Test the restriction without changing the working application. The following is expected to be rejected (or report an InvalidSpecError); if a record was created, delete it non-cascading.
```bash
argocd app create blocked-example --project course --repo "$REPO_URL" --revision main --path labs/argocd/apps/demo --dest-server https://kubernetes.default.svc --dest-namespace forbidden
argocd app get blocked-example
# If it exists:
argocd app delete blocked-example --cascade=false
```
No sync is necessary for the negative test. Do not enable auto-sync on blocked-example.

### Private connection exercise (optional if no private repository)
Create a separate disposable private GitHub repository in your own account. Add a README. In the local Argo CD UI, open Settings → Repositories → Connect Repo, choose HTTPS, and enter the private repository's URL, your GitHub username and a short-lived fine-grained token with read-only Contents access to that repository. Verify successful connection; never export the credential. Remove the connection and revoke the credential after the lab. The course Application continues to use the public fork and restricted project.

## Evidence and reflection

Provide a sanitized project manifest, evidence of the allowed application and rejection message. Never submit credentials.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="07" />

<LessonComplete course="argocd" id="07" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
