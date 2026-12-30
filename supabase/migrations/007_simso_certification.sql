-- Migration 007: Add SIMSO certification (Siam International Math and Science Olympics)
-- Zero-DROP, idempotent.

INSERT INTO public.certifications (id, name)
VALUES ('simso', 'SIMSO')
ON CONFLICT (id) DO NOTHING;
