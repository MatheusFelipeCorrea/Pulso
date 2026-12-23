-- PULSO-TASK-234: moeda em que a pretensão da viagem do grupo foi digitada (valores existentes seguem em BRL).
ALTER TABLE "despesas_viagem_grupo" ADD COLUMN IF NOT EXISTS "moeda_valor" VARCHAR(3) NOT NULL DEFAULT 'BRL';
