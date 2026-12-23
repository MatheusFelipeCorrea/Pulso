-- PULSO-TASK-225 (BUG-24): idempotência da mensageria persistente (antes só em memória; reinício perdia a deduplicação).
CREATE TABLE IF NOT EXISTS "mensagens_processadas" (
    "id" VARCHAR(100) NOT NULL,
    "fila" VARCHAR(100),
    "processado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mensagens_processadas_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "mensagens_processadas_processado_em_idx" ON "mensagens_processadas"("processado_em");