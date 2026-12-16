-- Per-tenant LMS branding + learning-experience settings.
-- Additive only: existing settings JSON keeps working (the API schema also
-- fills these defaults), this migration backfills stored rows.

update public.organization_settings
set settings = settings || jsonb_build_object(
  'branding',
  '{"name":"Workspace","tagline":"Learning hub","primaryColor":"#5B5CE2","logoUrl":""}'::jsonb
)
where not (settings ? 'branding');

update public.organization_settings
set settings = settings || jsonb_build_object(
  'lms',
  '{"welcomeMessage":"Courses, guided paths and certificates for the whole team — pick up where you left off.","passingScorePercent":70,"selfEnrollment":true,"certificatesEnabled":true,"gamificationEnabled":false,"leaderboardEnabled":false}'::jsonb
)
where not (settings ? 'lms');
