---
title: "Installation and configuration"
description: "Select the disposable k3d context and install the pinned Argo CD release."
prev: {"text":"01. GitOps and Argo CD concepts","link":"/courses/argocd/beginner/session-01"}
next: {"text":"03. Deploy your first Application","link":"/courses/argocd/beginner/session-03"}
---

# 02. Installation and configuration

<LessonMeta course="argocd" id="02" />

## Learning objectives

- Select the disposable k3d context and install the pinned Argo CD release.
- Verify that Argo CD Pods are ready and the Application CRD is installed.
- Reach the dashboard and CLI through a localhost port-forward and replace the bootstrap password.

## Concepts

- **Cluster context** selects where `kubectl` acts. Confirm it before installing or deleting anything.
- **Components have separate jobs.** The API server handles UI and CLI access; the repo server renders manifests; the controller compares and syncs resources.
- **A port-forward is a local connection**, not a public endpoint. The lab's self-signed TLS exception is for `localhost` only.

![The browser and Argo CD CLI reach the API server in the k3d lab through a localhost port-forward. The repo server renders manifests, and the application controller reconciles resources.](/visuals/argocd-101/session-02.svg)

*If localhost stops responding, check the port-forward separately from the Argo CD Pods. Closing the forward does not stop the controllers.*

## Hands-on lab

Install Argo CD, inspect Pods and custom resources, then connect the CLI and dashboard. Change the initial admin password and keep it out of submissions.

<LabFiles course="argocd" id="02" />

### Before you start

- The `gitops-course` k3d cluster from [Session 01](/courses/argocd/beginner/session-01) is running.
- The Argo CD CLI matches the server version pinned in the [course setup](/courses/argocd/setup). Check with `argocd version --client`.

### 1. Install Argo CD in the course cluster

Select `k3d-gitops-course` and verify that its node is ready before installing:

```bash
kubectl config use-context k3d-gitops-course
kubectl get nodes
```

Install the controllers and custom resource definitions:

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/${ARGOCD_VERSION:-v3.5.12}/manifests/install.yaml"
kubectl get pods -n argocd -w
```
**Expected:** The Argo CD Pods become ready. Stop the watch with Ctrl+C and run `kubectl get crd | grep argoproj.io`; the output should include `applications.argoproj.io`.

### 2. Connect from your machine

In a dedicated terminal, start the port-forward and leave it running:
```bash
kubectl port-forward -n argocd svc/argocd-server 8080:443
```
Open https://localhost:8080. **Expected:** The Argo CD login page appears. A self-signed certificate warning is expected for this local lab.

### 3. Sign in and replace the bootstrap password

In the original terminal, read the initial password privately and enter it at the prompt. Do not copy it into screenshots or notes:

```bash
argocd admin initial-password -n argocd
argocd login localhost:8080 --username admin --insecure
argocd version
argocd account update-password
```
**Expected:** `argocd version` shows both client and server versions. After confirming the new password works, delete the bootstrap Secret with `kubectl delete secret argocd-initial-admin-secret -n argocd`. Keep the port-forward running for the remaining sessions.

## Evidence and reflection

### Verify your result

- Confirm the context is `k3d-gitops-course`, the Argo CD Pods are ready, and `applications.argoproj.io` appears in the CRD list.
- Open the Applications dashboard and record the client and server versions from `argocd version`.
- Confirm you can log in with the replacement password before removing the bootstrap Secret. Do not record either password.

### Reflect

If the dashboard is unreachable but the Pods are still ready, what would you check first?

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="02" />

<LessonComplete course="argocd" id="02" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
