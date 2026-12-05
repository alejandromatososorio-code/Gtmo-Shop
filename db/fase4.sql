-- FASE 4 · cuentas de clientes (leads), tamaño de envío y datos de entrega del pedido
-- EJECUTAR UNA SOLA VEZ en la consola de D1, ANTES de subir el código nuevo a GitHub.
-- (Si una línea ALTER da «duplicate column», esa parte ya estaba hecha: sigue con la siguiente.)

-- 1) Tamaño de envío por producto: 'p' = pequeño, 'g' = grande (para Baracoa, San Antonio e Imías)
ALTER TABLE productos ADD COLUMN t TEXT NOT NULL DEFAULT 'p';
UPDATE productos SET t='g' WHERE id IN ('p01','p02','p03','p09');

-- 2) Datos de entrega guardados con cada pedido
ALTER TABLE pedidos ADD COLUMN det TEXT NOT NULL DEFAULT '{}';

-- 3) Clientes registrados (captación de leads para email marketing)
CREATE TABLE IF NOT EXISTS leads(email TEXT PRIMARY KEY,nombre TEXT NOT NULL,tel TEXT NOT NULL DEFAULT '',muni TEXT NOT NULL DEFAULT '',zona TEXT NOT NULL DEFAULT '',mk INTEGER NOT NULL DEFAULT 1,tkh TEXT NOT NULL,ts INTEGER NOT NULL,upd INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS ix_leads_ts ON leads(ts);

-- 4) Nombre de la tienda
UPDATE config SET v='"Gtmo Shop"' WHERE k='marca';
