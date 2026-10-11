-- Internal CRM MVP: admin-only lead and activity records.
CREATE TABLE IF NOT EXISTS crm_leads (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_name text NOT NULL CHECK(length(company_name) BETWEEN 1 AND 200),
 contact_name text NOT NULL DEFAULT '' CHECK(length(contact_name)<=160), email text NOT NULL DEFAULT '' CHECK(length(email)<=254),
 phone text NOT NULL DEFAULT '' CHECK(length(phone)<=80), website text NOT NULL DEFAULT '' CHECK(length(website)<=500),
 segment text NOT NULL DEFAULT 'SME' CHECK(segment IN ('Accountant','Bookkeeper','SME','Freelancer','Integration partner','Other')),
 source text NOT NULL DEFAULT 'Manual' CHECK(length(source)<=100),
 stage text NOT NULL DEFAULT 'Research' CHECK(stage IN ('Research','Qualified','Contact approved','Contacted','Discovery','Trial','Paid','Lost')),
 notes text NOT NULL DEFAULT '' CHECK(length(notes)<=10000), next_follow_up_at timestamptz,
 created_by uuid REFERENCES users(id) ON DELETE SET NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS crm_leads_stage_idx ON crm_leads(stage);
CREATE INDEX IF NOT EXISTS crm_leads_follow_up_idx ON crm_leads(next_follow_up_at) WHERE next_follow_up_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS crm_leads_updated_idx ON crm_leads(updated_at DESC);
CREATE TABLE IF NOT EXISTS crm_activities (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lead_id uuid NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
 activity_type text NOT NULL CHECK(activity_type IN ('Note','Call','Email','Meeting','Reply','Stage change')),
 body text NOT NULL CHECK(length(body) BETWEEN 1 AND 5000), created_by uuid REFERENCES users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS crm_activities_lead_idx ON crm_activities(lead_id,created_at DESC);
