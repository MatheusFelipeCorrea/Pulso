-- PULSO-TASK-183 (BUG-02): objetos que existem no schema.prisma (e nos bancos compartilhados, criados via db push)
-- mas nunca tiveram migration. Tudo é idempotente: nos bancos existentes nada muda; em banco novo o
-- histórico de migrations passa a reproduzir exatamente o schema.prisma.

-- Enum CategoriaLembrete
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'CategoriaLembrete') THEN
    CREATE TYPE "CategoriaLembrete" AS ENUM ('ALUGUEL', 'CONDOMINIO', 'IPTU', 'SEGURO_RESIDENCIAL', 'LUZ', 'AGUA', 'GAS', 'INTERNET', 'TELEFONE', 'TV_ASSINATURA', 'FATURA_CARTAO', 'EMPRESTIMO', 'FINANCIAMENTO', 'INVESTIMENTO', 'IMPOSTO', 'DECLARACAO_IR', 'IPVA', 'SEGURO_VEICULO', 'LICENCIAMENTO', 'REVISAO_VEICULO', 'MULTA', 'PLANO_SAUDE', 'CONSULTA', 'EXAME', 'MEDICAMENTO', 'ACADEMIA', 'MENSALIDADE_ESCOLA', 'MENSALIDADE_FACULDADE', 'CURSO', 'MATERIAL_ESCOLAR', 'STREAMING', 'SOFTWARE', 'DOMINIO', 'HOSPEDAGEM', 'NUVEM', 'VACINA_PET', 'CONSULTA_PET', 'RACAO_PET', 'NOTA_FISCAL', 'FOLHA_PAGAMENTO', 'CONTRATO', 'RENOVACAO_CONTRATO', 'CERTIDAO', 'ALVARA', 'ANIVERSARIO', 'REUNIAO', 'COMPROMISSO', 'VIAGEM', 'RENOVACAO_DOCUMENTO', 'RECORRENTE', 'PARCELAMENTO', 'OUTRO');
  END IF;
END $$;

-- Valores novos de AntecedenciaLembrete
ALTER TYPE "AntecedenciaLembrete" ADD VALUE IF NOT EXISTS 'CINCO_DIAS';
ALTER TYPE "AntecedenciaLembrete" ADD VALUE IF NOT EXISTS 'UMA_SEMANA';

-- Colunas
ALTER TABLE "configuracoes_usuario"
  ADD COLUMN IF NOT EXISTS "google_calendar_id" TEXT,
  ADD COLUMN IF NOT EXISTS "renda_mensal_planejada" DECIMAL(12,2),
  ADD COLUMN IF NOT EXISTS "valor_padrao_passagem" DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS "vt_habilitado" BOOLEAN;

ALTER TABLE "lembretes"
  ADD COLUMN IF NOT EXISTS "categoria" "CategoriaLembrete" NOT NULL DEFAULT 'OUTRO',
  ADD COLUMN IF NOT EXISTS "pago" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "usuarios"
  ADD COLUMN IF NOT EXISTS "token_reset_expira" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "token_reset_senha" VARCHAR(64),
  ADD COLUMN IF NOT EXISTS "token_verificacao_email" VARCHAR(64),
  ADD COLUMN IF NOT EXISTS "token_verificacao_expira" TIMESTAMP(3);

-- Índices
CREATE INDEX IF NOT EXISTS "usuarios_token_verificacao_email_idx" ON "usuarios"("token_verificacao_email");
CREATE INDEX IF NOT EXISTS "usuarios_token_reset_senha_idx" ON "usuarios"("token_reset_senha");

-- FK transacoes.categoria_id: o schema exige ON DELETE SET NULL (só recria se a regra atual for outra)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'transacoes_categoria_id_fkey' AND confdeltype <> 'n'
  ) THEN
    ALTER TABLE "transacoes" DROP CONSTRAINT "transacoes_categoria_id_fkey";
    ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_categoria_id_fkey"
      FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;