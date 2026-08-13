CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  current_title TEXT,
  experience_level TEXT,
  years_experience INTEGER CHECK (years_experience >= 0),
  skills TEXT[] NOT NULL DEFAULT '{}',
  industries TEXT[] NOT NULL DEFAULT '{}',
  work_experience JSONB NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(work_experience) = 'array'),
  education JSONB NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(education) = 'object'),
  job_titles_seeking TEXT[] NOT NULL DEFAULT '{}',
  remote_preference TEXT,
  preferred_locations TEXT[] NOT NULL DEFAULT '{}',
  salary_expectation TEXT,
  cover_letter_tone TEXT,
  linkedin_url TEXT,
  portfolio_url TEXT,
  work_authorization TEXT,
  resume_pdf_url TEXT,
  is_complete BOOLEAN NOT NULL DEFAULT FALSE,
  completion_percentage SMALLINT NOT NULL DEFAULT 0 CHECK (completion_percentage BETWEEN 0 AND 100),
  missing_fields TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.resumes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  url TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  content_type TEXT NOT NULL CHECK (content_type = 'application/pdf'),
  byte_size BIGINT NOT NULL CHECK (byte_size >= 0),
  source_type TEXT NOT NULL CHECK (source_type IN ('uploaded', 'generated', 'tailored')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.agent_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  job_title_searched TEXT,
  location_searched TEXT,
  jobs_found INTEGER NOT NULL DEFAULT 0 CHECK (jobs_found >= 0),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  anonymized_at TIMESTAMPTZ,
  CHECK (
    (status = 'running' AND completed_at IS NULL)
    OR (status IN ('completed', 'failed') AND completed_at IS NOT NULL)
  )
);

CREATE TABLE public.jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID REFERENCES public.agent_runs(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  source TEXT NOT NULL CHECK (source IN ('search', 'url')),
  source_url TEXT,
  external_apply_url TEXT,
  title TEXT,
  company TEXT,
  location TEXT,
  salary TEXT,
  job_type TEXT,
  about_role TEXT,
  responsibilities TEXT[],
  requirements TEXT[],
  nice_to_have TEXT[],
  benefits TEXT[],
  about_company TEXT,
  match_score SMALLINT NOT NULL CHECK (match_score BETWEEN 0 AND 100),
  match_reason TEXT,
  matched_skills TEXT[],
  missing_skills TEXT[],
  company_research JSONB,
  tailored_resume_url TEXT,
  tailoring_metadata JSONB,
  cover_letter TEXT,
  cover_letter_metadata JSONB,
  found_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  anonymized_at TIMESTAMPTZ
);

CREATE TABLE public.agent_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id UUID REFERENCES public.agent_runs(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  message TEXT,
  level TEXT NOT NULL CHECK (level IN ('info', 'success', 'warning', 'error')),
  job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  anonymized_at TIMESTAMPTZ
);

CREATE INDEX resumes_user_id_idx ON public.resumes(user_id);
CREATE UNIQUE INDEX resumes_one_active_per_user_idx ON public.resumes(user_id) WHERE is_active;
CREATE INDEX agent_runs_user_started_at_idx ON public.agent_runs(user_id, started_at DESC);
CREATE INDEX jobs_run_id_idx ON public.jobs(run_id);
CREATE INDEX jobs_user_found_at_idx ON public.jobs(user_id, found_at DESC);
CREATE INDEX jobs_user_match_score_idx ON public.jobs(user_id, match_score DESC);
CREATE INDEX agent_logs_user_created_at_idx ON public.agent_logs(user_id, created_at DESC);
CREATE INDEX agent_logs_run_id_idx ON public.agent_logs(run_id);
CREATE INDEX agent_logs_job_id_idx ON public.agent_logs(job_id);
CREATE INDEX agent_runs_anonymized_at_idx ON public.agent_runs(anonymized_at) WHERE anonymized_at IS NOT NULL;
CREATE INDEX jobs_anonymized_at_idx ON public.jobs(anonymized_at) WHERE anonymized_at IS NOT NULL;
CREATE INDEX agent_logs_anonymized_at_idx ON public.agent_logs(anonymized_at) WHERE anonymized_at IS NOT NULL;

CREATE OR REPLACE FUNCTION public.set_jobpilot_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_profile_completion()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  next_missing_fields TEXT[] := '{}';
  expected_field_count CONSTANT SMALLINT := 19;
BEGIN
  IF NULLIF(BTRIM(COALESCE(NEW.full_name, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'FULL_NAME');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.email, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'EMAIL');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.phone, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'PHONE');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.location, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'LOCATION');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.linkedin_url, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'LINKEDIN_URL');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.portfolio_url, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'PORTFOLIO_URL');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.work_authorization, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'WORK_AUTHORIZATION');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.current_title, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'CURRENT_TITLE');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.experience_level, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'EXPERIENCE_LEVEL');
  END IF;

  IF NEW.years_experience IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'YEARS_EXPERIENCE');
  END IF;

  IF cardinality(NEW.skills) = 0 THEN
    next_missing_fields := array_append(next_missing_fields, 'SKILLS');
  END IF;

  IF cardinality(NEW.industries) = 0 THEN
    next_missing_fields := array_append(next_missing_fields, 'INDUSTRIES');
  END IF;

  IF jsonb_array_length(NEW.work_experience) = 0 THEN
    next_missing_fields := array_append(next_missing_fields, 'WORK_EXPERIENCE');
  END IF;

  IF NEW.education = '{}'::jsonb THEN
    next_missing_fields := array_append(next_missing_fields, 'EDUCATION');
  END IF;

  IF cardinality(NEW.job_titles_seeking) = 0 THEN
    next_missing_fields := array_append(next_missing_fields, 'JOB_TITLES_SEEKING');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.remote_preference, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'REMOTE_PREFERENCE');
  END IF;

  IF cardinality(NEW.preferred_locations) = 0 THEN
    next_missing_fields := array_append(next_missing_fields, 'PREFERRED_LOCATIONS');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.salary_expectation, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'SALARY_EXPECTATION');
  END IF;

  IF NULLIF(BTRIM(COALESCE(NEW.cover_letter_tone, '')), '') IS NULL THEN
    next_missing_fields := array_append(next_missing_fields, 'COVER_LETTER_TONE');
  END IF;

  NEW.missing_fields = next_missing_fields;
  NEW.completion_percentage = ROUND(
    ((expected_field_count - cardinality(next_missing_fields))::NUMERIC / expected_field_count) * 100
  )::SMALLINT;
  NEW.is_complete = cardinality(next_missing_fields) = 0;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.prepare_resume_write()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF (
      SELECT COUNT(*)
      FROM public.resumes
      WHERE user_id = NEW.user_id
    ) >= 5 THEN
      RAISE EXCEPTION 'A user may keep at most five resumes';
    END IF;

    NEW.is_active = TRUE;
    UPDATE public.resumes
    SET is_active = FALSE
    WHERE user_id = NEW.user_id
      AND is_active = TRUE;
  ELSIF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'resume ownership cannot change';
  ELSIF NEW.is_active AND NOT OLD.is_active THEN
    UPDATE public.resumes
    SET is_active = FALSE
    WHERE user_id = NEW.user_id
      AND id <> NEW.id
      AND is_active = TRUE;
  ELSIF OLD.is_active AND NOT NEW.is_active THEN
    RAISE EXCEPTION 'activate another resume instead of deactivating the active resume';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_profile_active_resume()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  owner_id UUID;
BEGIN
  owner_id := COALESCE(NEW.user_id, OLD.user_id);

  IF TG_OP = 'DELETE' AND OLD.is_active THEN
    UPDATE public.resumes
    SET is_active = TRUE
    WHERE id = (
      SELECT id
      FROM public.resumes
      WHERE user_id = owner_id
      ORDER BY created_at DESC, id DESC
      LIMIT 1
    );
  END IF;

  UPDATE public.profiles
  SET resume_pdf_url = (
    SELECT url
    FROM public.resumes
    WHERE user_id = owner_id
      AND is_active = TRUE
    LIMIT 1
  )
  WHERE id = owner_id;

  RETURN NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_jobpilot_relationships()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_TABLE_NAME = 'jobs' AND NEW.run_id IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM public.agent_runs
    WHERE id = NEW.run_id
      AND user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'job run must belong to the same user';
  END IF;

  IF TG_TABLE_NAME = 'agent_logs' AND NEW.run_id IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM public.agent_runs
    WHERE id = NEW.run_id
      AND user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'log run must belong to the same user';
  END IF;

  IF TG_TABLE_NAME = 'agent_logs' AND NEW.job_id IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM public.jobs
    WHERE id = NEW.job_id
      AND user_id = NEW.user_id
  ) THEN
    RAISE EXCEPTION 'log job must belong to the same user';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.anonymize_jobpilot_data()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  anonymized_time TIMESTAMPTZ := NOW();
BEGIN
  UPDATE public.agent_logs
  SET user_id = NULL,
      run_id = NULL,
      job_id = NULL,
      message = NULL,
      anonymized_at = anonymized_time
  WHERE user_id = OLD.id;

  UPDATE public.jobs
  SET user_id = NULL,
      run_id = NULL,
      source_url = NULL,
      external_apply_url = NULL,
      title = NULL,
      company = NULL,
      location = NULL,
      salary = NULL,
      job_type = NULL,
      about_role = NULL,
      responsibilities = NULL,
      requirements = NULL,
      nice_to_have = NULL,
      benefits = NULL,
      about_company = NULL,
      match_reason = NULL,
      matched_skills = NULL,
      missing_skills = NULL,
      company_research = CASE
        WHEN company_research IS NULL THEN NULL
        ELSE jsonb_build_object('present', TRUE)
      END,
      tailored_resume_url = NULL,
      tailoring_metadata = NULL,
      cover_letter = NULL,
      cover_letter_metadata = NULL,
      anonymized_at = anonymized_time
  WHERE user_id = OLD.id;

  UPDATE public.agent_runs
  SET user_id = NULL,
      job_title_searched = NULL,
      location_searched = NULL,
      anonymized_at = anonymized_time
  WHERE user_id = OLD.id;

  RETURN OLD;
END;
$$;

CREATE OR REPLACE FUNCTION public.purge_anonymized_jobpilot_data()
RETURNS TABLE (
  agent_logs_deleted BIGINT,
  jobs_deleted BIGINT,
  agent_runs_deleted BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  retention_cutoff TIMESTAMPTZ := NOW() - INTERVAL '30 days';
  deleted_logs BIGINT;
  deleted_jobs BIGINT;
  deleted_runs BIGINT;
BEGIN
  DELETE FROM public.agent_logs
  WHERE anonymized_at < retention_cutoff;
  GET DIAGNOSTICS deleted_logs = ROW_COUNT;

  DELETE FROM public.jobs
  WHERE anonymized_at < retention_cutoff;
  GET DIAGNOSTICS deleted_jobs = ROW_COUNT;

  DELETE FROM public.agent_runs
  WHERE anonymized_at < retention_cutoff;
  GET DIAGNOSTICS deleted_runs = ROW_COUNT;

  RETURN QUERY SELECT deleted_logs, deleted_jobs, deleted_runs;
END;
$$;

CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_jobpilot_updated_at();

CREATE TRIGGER profiles_sync_completion
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.sync_profile_completion();

CREATE TRIGGER profiles_anonymize_data
BEFORE DELETE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.anonymize_jobpilot_data();

CREATE TRIGGER resumes_set_updated_at
BEFORE UPDATE ON public.resumes
FOR EACH ROW
EXECUTE FUNCTION public.set_jobpilot_updated_at();

CREATE TRIGGER resumes_prepare_write
BEFORE INSERT OR UPDATE ON public.resumes
FOR EACH ROW
EXECUTE FUNCTION public.prepare_resume_write();

CREATE TRIGGER resumes_sync_active_profile
AFTER INSERT OR UPDATE OR DELETE ON public.resumes
FOR EACH ROW
EXECUTE FUNCTION public.sync_profile_active_resume();

CREATE TRIGGER jobs_validate_relationships
BEFORE INSERT OR UPDATE ON public.jobs
FOR EACH ROW
EXECUTE FUNCTION public.validate_jobpilot_relationships();

CREATE TRIGGER agent_logs_validate_relationships
BEFORE INSERT OR UPDATE ON public.agent_logs
FOR EACH ROW
EXECUTE FUNCTION public.validate_jobpilot_relationships();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_logs ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resumes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_runs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_logs TO authenticated;

CREATE POLICY profiles_select_own
ON public.profiles
FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()));

CREATE POLICY profiles_insert_own
ON public.profiles
FOR INSERT TO authenticated
WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY profiles_update_own
ON public.profiles
FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()))
WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY profiles_delete_own
ON public.profiles
FOR DELETE TO authenticated
USING (id = (SELECT auth.uid()));

CREATE POLICY resumes_select_own
ON public.resumes
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY resumes_insert_own
ON public.resumes
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY resumes_update_own
ON public.resumes
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY resumes_delete_own
ON public.resumes
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY agent_runs_select_own
ON public.agent_runs
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY agent_runs_insert_own
ON public.agent_runs
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY agent_runs_update_own
ON public.agent_runs
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY agent_runs_delete_own
ON public.agent_runs
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY jobs_select_own
ON public.jobs
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY jobs_insert_own
ON public.jobs
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY jobs_update_own
ON public.jobs
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY jobs_delete_own
ON public.jobs
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY agent_logs_select_own
ON public.agent_logs
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE POLICY agent_logs_insert_own
ON public.agent_logs
FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY agent_logs_update_own
ON public.agent_logs
FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY agent_logs_delete_own
ON public.agent_logs
FOR DELETE TO authenticated
USING (user_id = (SELECT auth.uid()));

REVOKE ALL ON FUNCTION public.purge_anonymized_jobpilot_data() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purge_anonymized_jobpilot_data() TO project_admin;
