---
title: "Installation and configuration"
description: "Verify the Kubernetes context; install a pinned release of Argo CD; log in using UI and CLI."
prev: {"text":"01. GitOps and Argo CD concepts","link":"/courses/argocd/beginner/session-01"}
next: {"text":"03. Deploy your first Application","link":"/courses/argocd/beginner/session-03"}
---

# 02. Installation and configuration

<LessonMeta course="argocd" id="02" />

## Learning objectives

Verify the Kubernetes context; install a pinned release of Argo CD; log in using UI and CLI.

## Concepts

Use a disposable Kubernetes cluster so that learning exercises cannot modify a production environment. Argo CD installs its own custom resource types and controllers. The server, repo server and controller have separate responsibilities, which helps locate problems. A local port-forward exposes the dashboard only on your machine. A self-signed test certificate is acceptable only in this isolated setup; use trusted TLS for real servers.

![The browser and Argo CD CLI reach the API server in the k3d lab through a localhost port-forward. The repo server renders manifests, and the application controller reconciles resources.](/visuals/argocd-101/session-02.svg)

*If localhost stops responding, check the port-forward separately from the Argo CD Pods. Closing the forward does not stop the controllers.*

## Hands-on lab

Install Argo CD, inspect Pods and custom resources, then connect the CLI and dashboard. Change the initial admin password and keep it out of submissions.

<LabFiles course="argocd" id="02" />

Use the `gitops-course` k3d cluster created in [Session 01](/courses/argocd/beginner/session-01). If you do not have it, follow that session's k3d setup before installing Argo CD.

### Install
```bash
kubectl config use-context k3d-gitops-course
kubectl get nodes
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts -f "https://raw.githubusercontent.com/argoproj/argo-cd/${ARGOCD_VERSION:-v3.5.12}/manifests/install.yaml"
kubectl get pods -n argocd -w
```
Press Ctrl+C when all expected components are ready. Inspect CRDs with `kubectl get crd | grep argoproj.io`. Install the matching CLI using the root README; check `argocd version --client`.

In a dedicated terminal keep the following running:
```bash
kubectl port-forward -n argocd svc/argocd-server 8080:443
```
Open https://localhost:8080. Local self-signed warning is expected. In the original terminal:
```bash
argocd admin initial-password -n argocd
argocd login localhost:8080 --username admin --insecure
argocd version
argocd account update-password
```
Enter credentials interactively; never screenshot the secret. After confirming the new password works, delete the bootstrap secret with `kubectl delete secret argocd-initial-admin-secret -n argocd`. Keep port-forward running for remaining sessions.

## Evidence and reflection

Provide the client and server version and a screenshot of ready Pods or the empty Applications dashboard. Do not reveal passwords.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="02" />

<LessonComplete course="argocd" id="02" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
