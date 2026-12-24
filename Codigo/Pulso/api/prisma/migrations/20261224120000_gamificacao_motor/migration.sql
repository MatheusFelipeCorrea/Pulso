-- CreateEnum
CREATE TYPE "OrigemXp" AS ENUM ('TRANSACAO', 'QUIZ_ACERTO', 'QUIZ_CONCLUIDO', 'QUIZ_PERFEITO', 'META_CONCLUIDA', 'DESAFIO', 'CONQUISTA');

-- CreateEnum
CREATE TYPE "RaridadeConquista" AS ENUM ('COMUM', 'RARA', 'EPICA', 'LENDARIA');

-- CreateEnum
CREATE TYPE "CategoriaConquista" AS ENUM ('PRIMEIROS_PASSOS', 'CONSTANCIA', 'REGISTRO', 'ORCAMENTO', 'METAS', 'DIVIDAS', 'ECONOMIA', 'CONHECIMENTO', 'DESAFIOS', 'VIAGENS_GRUPOS', 'ELOS');

-- AlterTable
ALTER TABLE "sequencias" ADD COLUMN     "ultimo_dia_ativo" DATE;

-- AlterTable
ALTER TABLE "conquistas" ADD COLUMN     "categoria" "CategoriaConquista" NOT NULL DEFAULT 'PRIMEIROS_PASSOS',
ADD COLUMN     "ordem" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "raridade" "RaridadeConquista" NOT NULL DEFAULT 'COMUM';

-- CreateTable
CREATE TABLE "eventos_xp" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "origem" "OrigemXp" NOT NULL,
    "xp" INTEGER NOT NULL,
    "descricao" VARCHAR(160) NOT NULL,
    "referencia_id" VARCHAR(80) NOT NULL,
    "dia" DATE NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_xp_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "eventos_xp_usuario_id_criado_em_idx" ON "eventos_xp"("usuario_id", "criado_em" DESC);

-- CreateIndex
CREATE INDEX "eventos_xp_usuario_id_origem_dia_idx" ON "eventos_xp"("usuario_id", "origem", "dia");

-- CreateIndex
CREATE UNIQUE INDEX "eventos_xp_usuario_id_origem_referencia_id_key" ON "eventos_xp"("usuario_id", "origem", "referencia_id");

-- AddForeignKey
ALTER TABLE "eventos_xp" ADD CONSTRAINT "eventos_xp_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill: streaks existentes continuam a partir do último dia ativo em America/Sao_Paulo
UPDATE "sequencias"
SET "ultimo_dia_ativo" = ("ultima_atividade" AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')::date
WHERE "ultima_atividade" IS NOT NULL;
