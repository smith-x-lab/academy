---
title: "GitOps and Argo CD concepts"
description: "Distinguish desired state from live state; describe the pull-based reconciliation model; distinguish CI from CD."
prev: {"text":"Course setup","link":"/courses/argocd/setup"}
next: {"text":"02. Installation and configuration","link":"/courses/argocd/beginner/session-02"}
---

# 01. GitOps and Argo CD concepts

<LessonMeta course="argocd" id="01" />

## Learning objectives

Distinguish desired state from live state; describe the pull-based reconciliation model; distinguish CI from CD.

## Concepts

When a deployment is launched directly by a CI pipeline, delivery stops when the pipeline exits. GitOps makes the desired configuration a versioned contract and introduces an ongoing reconciliation process. An image build still belongs in CI; Argo CD consumes deployable configuration. The application controller compares desired and observed resources; the repository server prepares manifests; the API server exposes the user interface and API. State comparison and workload health answer different questions.

![CI builds the image; Argo CD pulls the desired state from Git, compares it with the live cluster, and applies changes on sync.](/visuals/argocd-101/session-01.svg)

*In the lab, Git calls for one replica while the cluster runs two. Think about which arrow is missing when you manage the Deployment with `kubectl apply` alone.*

## Hands-on lab

Compare declarative YAML with an intentionally changed live Deployment. Record both replica counts and explain which state would win if a reconciler were enforcing Git.

<LabFiles course="argocd" id="01" />

Start with the [course setup](/courses/argocd/setup).

### Install k3d and create the lab cluster

Start Docker or Docker Desktop. Install k3d with `brew install k3d` if you use Homebrew, or download the binary for your OS and architecture from the [k3d release page](https://github.com/k3d-io/k3d/releases/latest) and put it on your `PATH`. See the [k3d installation guide](https://k3d.io/stable/#installation) for platform-specific steps.

```bash
docker info --format '{{.ServerVersion}}'
k3d version
k3d cluster create gitops-course --wait --timeout 180s
kubectl config use-context k3d-gitops-course
kubectl get nodes
```

Continue only once the node is `Ready` and `kubectl config current-context` prints `k3d-gitops-course`. If you already created this **disposable course cluster**, reuse it rather than creating it again. The course uses `kubectl port-forward`, so no application ports need to be published when creating the cluster.

### Run the baseline
```bash
kubectl config current-context
kubectl create namespace baseline
kubectl apply -n baseline -f apps/demo/
kubectl rollout status deployment/gitops-web -n baseline --timeout=180s
kubectl scale deployment/gitops-web -n baseline --replicas=2
kubectl get deployment gitops-web -n baseline
grep replicas apps/demo/deployment.yaml
```
Wait for two replicas; the file declares one. No GitOps controller corrects this baseline. Reapply the directory and see the count return to one. Record the comparison, then delete only the baseline namespace:
```bash
kubectl apply -n baseline -f apps/demo/
kubectl delete namespace baseline
```
Keep the k3d cluster for [Session 02](/courses/argocd/beginner/session-02).

## Evidence and reflection

Show the desired and live replica counts; explain why a plain kubectl apply is not continuous reconciliation.

Record the evidence privately; never include credentials, private keys or real backups.

## Knowledge check

<LessonQuiz course="argocd" id="01" />

<LessonComplete course="argocd" id="01" />

## Further reading

- [Argo CD documentation](https://argo-cd.readthedocs.io/en/stable/)
