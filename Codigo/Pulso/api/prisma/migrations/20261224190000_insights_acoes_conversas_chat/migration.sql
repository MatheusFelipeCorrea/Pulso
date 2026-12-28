-- CreateTable
CREATE TABLE "insights_acoes" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "mes_referencia" DATE NOT NULL,
    "chave" VARCHAR(80) NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "status" VARCHAR(12) NOT NULL,
    "referencia_id" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "insights_acoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conversas_chat" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "titulo" VARCHAR(80) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversas_chat_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "mensagens_chat" ADD COLUMN "conversa_id" TEXT,
ADD COLUMN "metadados" JSONB;

-- CreateIndex
CREATE UNIQUE INDEX "insights_acoes_usuario_id_mes_referencia_chave_key" ON "insights_acoes"("usuario_id", "mes_referencia", "chave");

-- CreateIndex
CREATE INDEX "conversas_chat_usuario_id_atualizado_em_idx" ON "conversas_chat"("usuario_id", "atualizado_em" DESC);

-- CreateIndex
CREATE INDEX "mensagens_chat_conversa_id_criado_em_idx" ON "mensagens_chat"("conversa_id", "criado_em");

-- AddForeignKey
ALTER TABLE "insights_acoes" ADD CONSTRAINT "insights_acoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversas_chat" ADD CONSTRAINT "conversas_chat_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensagens_chat" ADD CONSTRAINT "mensagens_chat_conversa_id_fkey" FOREIGN KEY ("conversa_id") REFERENCES "conversas_chat"("id") ON DELETE CASCADE ON UPDATE CASCADE;