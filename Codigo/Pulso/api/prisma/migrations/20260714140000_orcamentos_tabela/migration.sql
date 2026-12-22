-- PULSO-TASK-183 (BUG-02): a tabela "orcamentos" foi criada nos bancos compartilhados sem migration
-- (a migration 20260714150000_add_orcamento_rollover apenas faz ALTER nela).
-- Tudo é idempotente: em bancos que já têm a tabela nada muda; em banco novo ela é criada
-- sem as colunas de rollover, que continuam sendo adicionadas pela migration seguinte.

CREATE TABLE IF NOT EXISTS "orcamentos" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "categoria_id" TEXT NOT NULL,
    "mes_referencia" DATE NOT NULL,
    "limite_valor" DECIMAL(12,2) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "orcamentos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "orcamentos_usuario_id_categoria_id_mes_referencia_key" ON "orcamentos"("usuario_id", "categoria_id", "mes_referencia");
CREATE INDEX IF NOT EXISTS "orcamentos_usuario_id_mes_referencia_idx" ON "orcamentos"("usuario_id", "mes_referencia");
CREATE INDEX IF NOT EXISTS "orcamentos_categoria_id_idx" ON "orcamentos"("categoria_id");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orcamentos_usuario_id_fkey') THEN
    ALTER TABLE "orcamentos" ADD CONSTRAINT "orcamentos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orcamentos_categoria_id_fkey') THEN
    ALTER TABLE "orcamentos" ADD CONSTRAINT "orcamentos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;