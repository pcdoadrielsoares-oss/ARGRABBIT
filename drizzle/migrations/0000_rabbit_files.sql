CREATE TABLE public.rabbit_files (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, original_name text NOT NULL, storage_path text NOT NULL UNIQUE, mime_type text NOT NULL, bytes bigint NOT NULL, release_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.rabbit_files TO anon, authenticated;
GRANT ALL ON public.rabbit_files TO service_role;
ALTER TABLE public.rabbit_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read released rabbit files" ON public.rabbit_files FOR SELECT TO anon, authenticated USING (release_at IS NULL OR release_at <= now());
CREATE INDEX rabbit_files_release_idx ON public.rabbit_files (release_at, created_at DESC);