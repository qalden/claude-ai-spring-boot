-- V1: Baseline schema extracted from Hibernate entity mappings.
-- Hand-edits applied (per plan): explicit constraint names, DEFAULT now() on created_at columns.

CREATE TABLE person (
    id             BIGSERIAL,
    owner_subject  VARCHAR(255)  NOT NULL,
    first_name     VARCHAR(255)  NOT NULL,
    last_name      VARCHAR(255)  NOT NULL,
    email          VARCHAR(255)  NOT NULL,
    phone          VARCHAR(255),
    birth_date     DATE,
    gender         VARCHAR(255),
    street         VARCHAR(255),
    city           VARCHAR(255),
    country        VARCHAR(255),
    zip_code       VARCHAR(255),
    created_at     TIMESTAMP     NOT NULL DEFAULT now(),
    updated_at     TIMESTAMP,
    CONSTRAINT pk_person PRIMARY KEY (id),
    CONSTRAINT uk_person_email UNIQUE (email)
);

CREATE TABLE reminder (
    id             BIGSERIAL,
    owner_subject  VARCHAR(255)  NOT NULL,
    title          VARCHAR(255)  NOT NULL,
    description    VARCHAR(2000),
    remind_at      TIMESTAMP     NOT NULL,
    status         VARCHAR(255)  NOT NULL,
    priority       VARCHAR(255)  NOT NULL,
    person_id      BIGINT        NOT NULL,
    created_at     TIMESTAMP     NOT NULL DEFAULT now(),
    updated_at     TIMESTAMP,
    CONSTRAINT pk_reminder   PRIMARY KEY (id),
    CONSTRAINT fk_reminder_person FOREIGN KEY (person_id) REFERENCES person(id)
);
