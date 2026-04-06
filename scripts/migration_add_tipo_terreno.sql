-- ============================================================
-- Migration: Add tipo_terreno column to terrenos table
-- Date: 2026-02-19
-- Description: Classifies each terrain by its legal/building type
-- Values: urbano, com_projeto_aprovado, rustico, nao_edificavel
-- ============================================================

-- Step 1: Add the column with default 'urbano'
ALTER TABLE terrenos
ADD COLUMN IF NOT EXISTS tipo_terreno VARCHAR(30) DEFAULT 'urbano';

-- Step 2: Add a CHECK constraint to enforce valid values
ALTER TABLE terrenos
ADD CONSTRAINT chk_tipo_terreno
CHECK (tipo_terreno IN ('urbano', 'com_projeto_aprovado', 'rustico', 'nao_edificavel'));

-- Step 3: Create an index for fast filtering by type
CREATE INDEX IF NOT EXISTS idx_terrenos_tipo ON terrenos(tipo_terreno);

-- ============================================================
-- After running this migration, update each terrain's type:
--
-- UPDATE terrenos SET tipo_terreno = 'com_projeto_aprovado' WHERE titulo ILIKE '%projeto%' OR titulo ILIKE '%aprovado%';
-- UPDATE terrenos SET tipo_terreno = 'rustico' WHERE titulo ILIKE '%rustico%' OR titulo ILIKE '%rústico%';
-- UPDATE terrenos SET tipo_terreno = 'nao_edificavel' WHERE titulo ILIKE '%nao edificavel%' OR titulo ILIKE '%não edificável%';
--
-- Or update manually per terrain ID:
-- UPDATE terrenos SET tipo_terreno = 'com_projeto_aprovado' WHERE id = <terrain_id>;
-- ============================================================

-- Verify the column was added
SELECT tipo_terreno, COUNT(*) as total FROM terrenos GROUP BY tipo_terreno;
