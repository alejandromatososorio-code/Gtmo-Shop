-- FASE 5 · inicio de sesión (Supabase) y datos de envío guardados en la cuenta
-- EJECUTAR UNA SOLA VEZ en la consola de D1, ANTES de subir el código nuevo.
-- (Si una línea da «duplicate column name», esa parte ya estaba hecha: sigue con la siguiente.)
-- Requiere haber ejecutado antes db/fase4.sql (tabla leads).
ALTER TABLE leads ADD COLUMN dir TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN ref TEXT NOT NULL DEFAULT '';
