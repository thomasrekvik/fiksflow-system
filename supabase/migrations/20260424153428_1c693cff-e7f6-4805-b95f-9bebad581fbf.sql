-- Add superadmin enum value (must be in its own transaction before use)
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'superadmin';

-- Inventory warranty fields
ALTER TABLE public.inventory
  ADD COLUMN IF NOT EXISTS warranty_days integer,
  ADD COLUMN IF NOT EXISTS warranty_type text;

-- Tenant subscription/discount fields
ALTER TABLE public.tenants
  ADD COLUMN IF NOT EXISTS subscription_price_ore BIGINT NOT NULL DEFAULT 399000,
  ADD COLUMN IF NOT EXISTS discount_type TEXT NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS discount_value NUMERIC NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_label TEXT;

DO $$ BEGIN
  ALTER TABLE public.tenants ADD CONSTRAINT tenants_discount_type_check
    CHECK (discount_type IN ('none', 'fixed', 'percent'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Company billing fields
ALTER TABLE public.company_settings
  ADD COLUMN IF NOT EXISTS billing_mode text NOT NULL DEFAULT 'consolidated',
  ADD COLUMN IF NOT EXISTS billing_email text,
  ADD COLUMN IF NOT EXISTS billing_address text,
  ADD COLUMN IF NOT EXISTS billing_postal_code text,
  ADD COLUMN IF NOT EXISTS billing_city text;

DO $$ BEGIN
  ALTER TABLE public.company_settings ADD CONSTRAINT company_settings_billing_mode_check
    CHECK (billing_mode IN ('consolidated', 'per_location'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Extensions for queues / scheduling
CREATE EXTENSION IF NOT EXISTS pg_net SCHEMA extensions;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    CREATE EXTENSION pg_cron;
  END IF;
END $$;
CREATE EXTENSION IF NOT EXISTS pgmq;

DO $$ BEGIN PERFORM pgmq.create('auth_emails'); EXCEPTION WHEN OTHERS THEN NULL; END $$;
DO $$ BEGIN PERFORM pgmq.create('transactional_emails'); EXCEPTION WHEN OTHERS THEN NULL; END $$;
DO $$ BEGIN PERFORM pgmq.create('auth_emails_dlq'); EXCEPTION WHEN OTHERS THEN NULL; END $$;
DO $$ BEGIN PERFORM pgmq.create('transactional_emails_dlq'); EXCEPTION WHEN OTHERS THEN NULL; END $$;