# Kubernetes Sealed Secrets Setup

This guide explains how to set up sealed-secrets for production deployments.

## Overview

Sealed Secrets allows you to commit encrypted secrets to Git. Only the K8s cluster with the sealing key can decrypt them.

## Initial Cluster Setup (One-time per cluster)

### 1. Install Sealed Secrets Controller

```bash
kubectl apply -f https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.24.0/controller.yaml
```

Wait for controller to be ready:
```bash
kubectl rollout status deployment/sealed-secrets-controller -n kube-system
```

### 2. Extract Sealing Key (Store Securely!)

The sealing key is generated automatically. Store it safely (KMS, vault, etc):

```bash
kubectl get secret -n kube-system \
  -l sealedsecrets.bitnami.com/sealed-secrets-key=active \
  -o jsonpath='{.items[0].data.tls\.crt}' | base64 -d > sealing-key.crt
```

**CRITICAL:** This key must be backed up and stored securely. Loss of this key means all sealed secrets become unrecoverable.

### 3. Importing Existing Sealing Key (For additional clusters)

If you have an existing sealing key from another cluster:

```bash
# Get base64-encoded key
cat sealing-key.crt | base64 | tr -d '\n'

# Create secret in new cluster
kubectl create secret tls sealed-secrets-key \
  -n kube-system \
  --cert=sealing-key.crt \
  --key=sealing-key-private.key
```

Restart controller pod to pick up the key.

## Sealing Secrets for This Project

### Prerequisites

Install kubeseal CLI:
```bash
wget https://github.com/bitnami-labs/sealed-secrets/releases/download/v0.24.0/kubeseal-0.24.0-linux-x86_64.tar.gz
tar xfz kubeseal-0.24.0-linux-x86_64.tar.gz
sudo install -m 755 kubeseal /usr/local/bin/kubeseal
```

### Seal Datasource Credentials

Create a secret manifest with DB credentials:

```bash
kubectl create secret generic datasource-secret \
  -n person-api \
  --from-literal=username=$DB_USERNAME \
  --from-literal=password=$DB_PASSWORD \
  --dry-run=client \
  -o yaml | kubeseal > k8s/sealed-secret-datasource.yaml
```

### Seal Keycloak Client Secret

```bash
kubectl create secret generic keycloak-client-secret \
  -n person-api \
  --from-literal=client-secret=$KEYCLOAK_CLIENT_SECRET \
  --dry-run=client \
  -o yaml | kubeseal > k8s/sealed-secret-keycloak-client.yaml
```

## Deployment

In K8s manifests (e.g., Deployment), reference the sealed secret:

```yaml
spec:
  containers:
    - name: api
      env:
        - name: DB_USERNAME
          valueFrom:
            secretKeyRef:
              name: datasource-secret
              key: username
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: datasource-secret
              key: password
```

The sealed-secrets controller automatically decrypts sealed-secret objects and creates corresponding Secret objects that K8s can use.
