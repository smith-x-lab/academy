# Session 04: Declarative Application and Git changes

**Goal:** Read an Application manifest; manage its source and destination declaratively; inspect differences before syncing.

Start from the previous session. See the [root setup](../../README.md).

## Declare the Application
```bash
sed "s|REPO_URL_PLACEHOLDER|$REPO_URL|g" sessions/04/application.yaml | kubectl apply -f -
argocd app get gitops-web
```
Edit apps/demo/content.yaml: change Release 1 to Release 2. Edit apps/demo/deployment.yaml: set replicas to 2.
```bash
git add apps/demo/
git commit -m "release: publish site version 2"
git push origin main
argocd app get gitops-web --refresh
argocd app diff gitops-web
argocd app sync gitops-web
argocd app wait gitops-web --health --sync --timeout 300
kubectl get deployment gitops-web -n gitops-demo
```
Check the website after the ConfigMap volume has refreshed (allow a short delay; restart port-forward if its target Pod changed). The Application template itself is applied by you, not by the app's source directory.

## Checkpoint
Provide the Application manifest with non-secret repository URL, Git commit ID and the final replica count.
