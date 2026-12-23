-- PULSO-TASK-232: registro persistente de códigos de uso único (state do OAuth e exchange code do login).
CREATE TABLE IF NOT EXISTS "codigos_uso_unico" (
    "chave" VARCHAR(100) NOT NULL,
    "tipo" VARCHAR(50) NOT NULL,
    "usado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expira_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "codigos_uso_unico_pkey" PRIMARY KEY ("chave")
);

CREATE INDEX IF NOT EXISTS "codigos_uso_unico_expira_em_idx" ON "codigos_uso_unico"("expira_em");
