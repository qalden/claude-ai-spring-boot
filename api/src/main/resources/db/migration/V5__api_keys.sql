-- V5: API key table for Authorization: ApiKey <token> authentication.
-- Each key is scoped to one tenant and inherits one user's permissions.

CREATE TABLE api_key (
    id              BIGSERIAL    NOT NULL,
    key_id          VARCHAR(32)  NOT NULL,
    secret_hash     BYTEA        NOT NULL,
    tenant_id       BIGINT       NOT NULL,
    owner_subject   VARCHAR(255) NOT NULL,
    label           VARCHAR(100) NOT NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT now(),
    revoked_at      TIMESTAMP    NULL,
    CONSTRAINT pk_api_key            PRIMARY KEY (id),
    CONSTRAINT uk_api_key_key_id     UNIQUE (key_id),
    CONSTRAINT fk_api_key_tenant     FOREIGN KEY (tenant_id) REFERENCES tenant(id) ON DELETE RESTRICT
);

CREATE INDEX idx_api_key_tenant_owner ON api_key (tenant_id, owner_subject);
