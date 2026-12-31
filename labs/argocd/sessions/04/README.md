# Session 04: Declarative Application and Git changes

**Goal:** Read an Application manifest; manage its source and destination declaratively; inspect differences before syncing.

## Before you start

- The `gitops-web` Application from [Session 03](../03/README.md) is `Synced` and `Healthy` in `k3d-gitops-course`.
- `REPO_URL` points to your learner repository. Run the commands from `labs/argocd`.

## 1. Declare the Application

Open `sessions/04/application.yaml` and identify its source and destination. Substitute your repository URL and apply the template:

```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/04/application.yaml | kubectl apply -f -
argocd app get gitops-web
```
**Expected:** `gitops-web` still points to the workload directory. The Application template is applied by you, not by the app's source directory.

## 2. Push and review the workload change

Set the page heading to **Release 2** in `apps/demo/content.yaml` and set `replicas: 2` in `apps/demo/deployment.yaml`. Push those changes and inspect the diff:

```bash
git add apps/demo/
git commit -m "release: publish site version 2"
git push origin main
argocd app get gitops-web --refresh
argocd app diff gitops-web
```

**Expected:** The diff shows the new website content and replica count. The manual Application has not yet applied them.

## 3. Sync the reviewed change

```bash
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl get deployment gitops-web -n gitops-demo
```
**Expected:** The Deployment reaches two ready replicas. Check for **Release 2** after the ConfigMap volume refreshes; restart the website port-forward from Session 03 if its target Pod changed.

## Checkpoint
Provide the Application manifest with non-secret repository URL, Git commit ID and the final replica count.
