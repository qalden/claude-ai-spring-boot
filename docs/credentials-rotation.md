# Credentials Rotation Guide

This document describes how to rotate secrets after removing them from committed config files.

## When to Rotate

- After removing hardcoded secrets from repo (initial remediation)
- On regular schedule (quarterly recommended)
- If credentials are exposed or leaked

## Rotation Steps

### 1. PostgreSQL Password Rotation

#### Local Development

Update .env.local with new password:

```bash
# Generate new password
openssl rand -base64 32

# Update .env.local
echo "DB_PASSWORD=<new-password>" >> .env.local
```

Restart postgres container:
```bash
docker-compose down postgres
docker-compose up -d postgres
```

#### Production K8s

Create new sealed secret with new password:

```bash
NEW_PASSWORD=$(openssl rand -base64 32)

kubectl create secret generic datasource-secret \
  -n person-api \
  --from-literal=username=postgres \
  --from-literal=password=$NEW_PASSWORD \
  --dry-run=client \
  -o yaml | kubeseal > k8s/sealed-secret-datasource.yaml

git add k8s/sealed-secret-datasource.yaml
git commit -m "rotate: update sealed datasource password"

# Deploy updated manifest
kubectl apply -f k8s/sealed-secret-datasource.yaml
```

Also update password in PostgreSQL server:

```bash
kubectl exec -it <postgres-pod> -- psql -U postgres -c "ALTER USER postgres WITH PASSWORD '<new-password>';"
```

### 2. Keycloak Client Secret Rotation

#### Local Development

Update .env.local:

```bash
# Generate new client secret (or use Keycloak admin UI)
NEW_SECRET=$(openssl rand -base64 32)
echo "KEYCLOAK_CLIENT_SECRET=$NEW_SECRET" >> .env.local
```

Then in Keycloak admin UI:
1. Navigate to Realms → person → Clients → person-api
2. Go to "Credentials" tab
3. Click "Regenerate Secret"
4. Copy new secret to .env.local

#### Production K8s

```bash
# Generate new secret
NEW_SECRET=$(openssl rand -base64 32)

# Create sealed secret
kubectl create secret generic keycloak-client-secret \
  -n person-api \
  --from-literal=client-secret=$NEW_SECRET \
  --dry-run=client \
  -o yaml | kubeseal > k8s/sealed-secret-keycloak-client.yaml

git add k8s/sealed-secret-keycloak-client.yaml
git commit -m "rotate: update sealed keycloak client secret"

kubectl apply -f k8s/sealed-secret-keycloak-client.yaml
```

Also regenerate in Keycloak:
1. Port-forward to Keycloak pod
2. Navigate to admin UI → Realms → person → Clients → person-api → Credentials
3. Click "Regenerate Secret"

## Verification

After rotation, verify connectivity:

```bash
# Check database connectivity
kubectl exec -it <api-pod> -- psql -h postgres -U postgres -c "SELECT 1"

# Check Keycloak token issuance
curl -X POST http://keycloak:8080/realms/person/protocol/openid-connect/token \
  -d "client_id=person-api&client_secret=<new-secret>&grant_type=client_credentials"
```
