ALTER TABLE public.store_settings
ADD COLUMN IF NOT EXISTS openclaw_webhook_url TEXT NOT NULL DEFAULT '';