-- Eneable uuid generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------
--ROLES ENUM
-----------------------------------------------
CREATE TYPE user_role AS ENUM ('admin', 'auditor', 'viewer');

-- ------------------------------------------------
-- USERS
-- --------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'viewer',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login TIMESTAMPTZ
);


-- --------------------------------------
-- PCI DSS REQUIREMENTS
-- -------------------------------------------------
CREATE TABLE IF NOT EXISTS pci_requirements (
    id SERIAL PRIMARY KEY,
    req_number VARCHAR(10) UNIQUE NOT NULL,
    category VARCHAR(255) NOT NULL,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    is_automated BOOLEAN DEFAULT false
);


-- -----------------------------------------------------
-- SCAN TARGET
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS scan_targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    host VARCHAR(255) NOT NULL,
    port INTEGER,
    target_type VARCHAR(50) NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ------------------------------------------------------------------------------
-- SCANS
-- ----------------------------------------------------------------------------
CREATE TYPE scan_status AS ENUM ('pending', 'running', 'completed', 'failed');

CREATE TABLE IF NOT EXISTS scans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_id UUID NOT NULL REFERENCES scan_targets(id),
    initiated_by UUID NOT NULL REFERENCES users(id),
    status scan_status NOT NULL DEFAULT 'pending',
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- -------------------------------------------------------------------------
-- SCAN FINDINGS
-- -----------------------------------------------------------------------------
CREATE TYPE finding_status AS ENUM ('pass', 'fail', 'warning', 'info');
CREATE TYPE finding_severity AS ENUM ('critical', 'high', 'medium', 'low', 'info');

CREATE TABLE IF NOT EXISTS scan_findings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    scan_id UUID NOT NULL REFERENCES scans(id) ON DELETE CASCADE,
    requirement_id INTEGER REFERENCES pci_requirements(id),
    check_name VARCHAR(255) NOT NULL,
    status finding_status NOT NULL,
    severity finding_severity NOT NULL DEFAULT 'info',
    title VARCHAR(500) NOT NULL,
    description TEXT,
    evidence JSONB,
    remediation TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------------------
-- AUDIT LOG (PCI req 10.2)
-- --------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    resource VARCHAR(255),
    resource_id TEXT,
    details JSONB,
    ip_address INET,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);