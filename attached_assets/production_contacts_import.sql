-- Step 1: Create the organization_contacts_list table if it doesn't exist
CREATE TABLE IF NOT EXISTS organization_contacts_list (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid()::text,
    organization_id VARCHAR REFERENCES organizations(id),
    name VARCHAR NOT NULL,
    street1 VARCHAR,
    street2 VARCHAR,
    city VARCHAR,
    state VARCHAR,
    postal_code VARCHAR,
    country VARCHAR,
    email VARCHAR,
    phone VARCHAR,
    donation_amount DECIMAL DEFAULT 0,
    region VARCHAR DEFAULT 'West',
    organization_type VARCHAR DEFAULT 'donor',
    notes TEXT,
    created_by VARCHAR,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Step 2: Get Pure Hands organization ID and show it
SELECT id, name, slug FROM organizations WHERE slug = 'purehands';

