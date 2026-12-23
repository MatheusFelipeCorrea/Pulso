-- PULSO-TASK-215 (PRD-11): as pretensões de viagem passam a ser digitadas na moeda da viagem (RN-070/RF-040).
-- Registros existentes ficam com 'BRL' (continuam significando reais); novas pretensões gravam a moeda da viagem.
ALTER TABLE "despesas_viagem" ADD COLUMN IF NOT EXISTS "moeda_valor" VARCHAR(3) NOT NULL DEFAULT 'BRL';
