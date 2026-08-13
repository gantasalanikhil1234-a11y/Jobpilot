ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

CREATE POLICY resumes_storage_select_own
ON storage.objects
FOR SELECT TO authenticated
USING (
  bucket = 'resumes'
  AND (storage.foldername(key))[1] = (SELECT auth.jwt() ->> 'sub')
);

CREATE POLICY resumes_storage_insert_own
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket = 'resumes'
  AND (storage.foldername(key))[1] = (SELECT auth.jwt() ->> 'sub')
);

CREATE POLICY resumes_storage_update_own
ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket = 'resumes'
  AND (storage.foldername(key))[1] = (SELECT auth.jwt() ->> 'sub')
)
WITH CHECK (
  bucket = 'resumes'
  AND (storage.foldername(key))[1] = (SELECT auth.jwt() ->> 'sub')
);

CREATE POLICY resumes_storage_delete_own
ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket = 'resumes'
  AND (storage.foldername(key))[1] = (SELECT auth.jwt() ->> 'sub')
);

GRANT USAGE ON SCHEMA storage TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON storage.objects TO authenticated;
