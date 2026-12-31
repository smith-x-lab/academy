---
title: "Sources and manifest rendering"
description: "Compare rendered manifests from the three environment overlays."
prev: {"text":"12. Hooks, waves and health checks","link":"/courses/argocd/intermediate/session-12"}
next: {"text":"14. ApplicationSets and app-of-apps","link":"/courses/argocd/intermediate/session-14"}
---

# 13. Sources and manifest rendering

<LessonMeta course="argocd" id="13" />

## Learning objectives

- Compare rendered manifests from the three environment overlays.
- Deploy a multi-source Application and identify the resources each source supplies.
- Explain why private Git access should use a repository-scoped read-only credential.

## Concepts

- **Rendering is not installation.** Kustomize applies overlays. Argo CD can render Helm charts from supported sources, including OCI, without creating a Helm release record.
- **Avoid source collisions.** Sources render separately and combine. Give them distinct responsibilities so they do not produce the same resource identity.
- **Separate trust from access.** Verify HTTPS or SSH host identity and scope any credential or template to the intended repositories.

## Hands-on lab

Compare overlays and deploy a multi-source Application. If Helm is available, render the chart. If you have a disposable private repository and scoped token, test anonymous denial, connect, deploy the fixture, and remove access.

<LabFiles course="argocd" id="13" />

### Before you start

- Verify `kubectl config current-context` prints `k3d-gitops-mid` before proceeding.
- Keep `REPO_URL` set to your learner repository and the Session 09 port-forward running. Helm is optional.

### 1. Render the overlays and sync the multi-source Application

```bash
for env in dev stage prod; do
 kubectl kustomize "intermediate/overlays/$env"
done
# Optional with Helm installed; render only:
helm template course-web intermediate/chart --set replicas=2
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/13/multi-source.yaml | kubectl apply -f -
argocd app sync mid-shared
argocd app wait mid-shared --health --sync --timeout 300
argocd app get mid-shared
kubectl get cm -n mid-dev
```
**Expected:** The multi-source app owns `course-notice` and `course-metadata`; neither belongs to `gitops-web-dev`. The Helm chart is rendered only, not deployed. Look up repo credential templates, OCI sources and verified SSH known hosts in the official declarative setup documentation. Compare their trust and authentication needs.

### 2. Optional: Authenticate to a disposable private source

Use only `k3d-gitops-mid` and its Session 09 Argo CD port-forward. Create a **new private SHA-1** GitHub repository (initialize it with a README on `main`), not a private copy of your course repository. Use your normal Git credentials to seed it, not the read-only credential Argo CD will use. If you cannot create a private repo or token, ask the instructor for a separate private fixture repo and a short-lived, scoped read-only credential. If no resource is available, record this checkpoint as not run.

```bash
# Replace OWNER and repository name; use a plain HTTPS URL, with no credentials.
export PRIVATE_REPO='OWNER/argocd-private-lab'
export PRIVATE_URL="https://github.com/${PRIVATE_REPO}.git"
if [[ "$(kubectl config current-context)" != k3d-gitops-mid ]]; then
  echo 'Stop: select the disposable k3d-gitops-mid context first.'
fi
```

Stop unless the context is correct. For your own repo, from `labs/argocd`:

```bash
SEED_DIR=$(mktemp -d)
git clone "$PRIVATE_URL" "$SEED_DIR/fixture"
git -C "$SEED_DIR/fixture" rev-parse --show-object-format  # continue only if sha1
mkdir -p "$SEED_DIR/fixture/manifests"
cp sessions/13/private-fixture.yaml "$SEED_DIR/fixture/manifests/configmap.yaml"
git -C "$SEED_DIR/fixture" add manifests/configmap.yaml
git -C "$SEED_DIR/fixture" commit -m 'Add disposable private source fixture'
git -C "$SEED_DIR/fixture" push origin main
```

Before adding credentials to Argo CD, verify the fixture isn't anonymously readable. The command must fail with an authentication/not-found response, not a DNS or TLS failure:

```bash
GIT_TERMINAL_PROMPT=0 GIT_ASKPASS=false \
  git -c credential.helper= -c http.extraHeader= ls-remote --exit-code "$PRIVATE_URL" refs/heads/main
```

Create a GitHub **fine-grained** personal access token: choose the fixture's owner as resource owner, select **only** that repository, grant **Contents: Read-only** (plus required read-only Metadata), and choose the shortest expiration available for the exercise. Do not grant write access or use an organization-wide token. Confirm the token is active if the owner requires approval.

In the Argo CD UI at `https://localhost:8080`, open **Settings → Repositories → Connect Repo**, choose HTTPS/Git, enter the exact value of `PRIVATE_URL`, associate it with project `mid-private-lesson` (create the project first as below), and enter the GitHub username and token in the username/password inputs. Do not save a URL-prefix credential template, disable TLS verification, or put the token in commands, files, screenshots, or submissions.

```bash
# Create the isolated project before connecting the repo in the UI.
sed '/^---$/,$d' sessions/13/private-source.yaml |
  sed "s|PRIVATE_REPO_URL|$PRIVATE_URL|g" |
  kubectl --context k3d-gitops-mid apply -f -
```

After the repository reports a successful connection in the UI, apply only the Application document and verify that Argo CD can deploy the private fixture:

```bash
sed -n '/^---$/,$p' sessions/13/private-source.yaml |
  sed "s|PRIVATE_REPO_URL|$PRIVATE_URL|g" |
  kubectl --context k3d-gitops-mid apply -f -
argocd app sync mid-private-lesson
argocd app wait mid-private-lesson --health --sync --timeout 180
kubectl --context k3d-gitops-mid -n mid-dev get configmap mid-private-lesson \
  -o jsonpath='{.data.checkpoint}{"\n"}'
```

**Expected:** `private-source-ok`. Save only the anonymous-denial result (redact the repo URL if necessary), app sync status and fixture marker.

### 3. Clean up if you ran the private-source exercise

If you attempted the private-source exercise, clean up even if deployment failed: delete the Application if created, remove the project-scoped repository connection in **Settings → Repositories**, revoke the token in GitHub (or confirm revocation with the instructor), and remove the project.

```bash
argocd app delete mid-private-lesson --cascade --yes  # if created
kubectl --context k3d-gitops-mid -n mid-dev delete configmap mid-private-lesson --ignore-not-found
kubectl --context k3d-gitops-mid -n argocd delete appproject mid-private-lesson --ignore-not-found
```

Delete your disposable GitHub repository after revocation; do not delete the instructor's. If you cloned the fixture, verify `SEED_DIR` is the temporary path printed by `printf '%s\n' "$SEED_DIR"`, then remove it with `rm -r -- "$SEED_DIR"`. Keep the learner repository, `course-mid`, `gitops-web-dev`, and `mid-shared` unchanged.

## Evidence and reflection

### Verify your result

- Compare the rendered environment differences and identify which source supplies each resource in the multi-source tree.
- If you ran the private-source exercise, record sanitized evidence of anonymous denial, deployment, and credential cleanup. Otherwise, record why you skipped it.

### Reflect

What could happen if two sources render the same resource name, namespace, group, and kind?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="13" />

<LessonComplete course="argocd" id="13" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
