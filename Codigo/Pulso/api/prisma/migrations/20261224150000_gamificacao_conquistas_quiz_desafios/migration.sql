-- CreateEnum
CREATE TYPE "DificuldadeDesafio" AS ENUM ('FACIL', 'MEDIO', 'DIFICIL');

-- CreateEnum
CREATE TYPE "StatusDesafio" AS ENUM ('ATIVO', 'CONCLUIDO', 'NAO_CONCLUIDO');

-- CreateEnum
CREATE TYPE "TipoPerguntaQuiz" AS ENUM ('FIXA', 'MODELO');

-- CreateEnum
CREATE TYPE "StatusQuiz" AS ENUM ('PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDO');

-- AlterTable
ALTER TABLE "sequencias" ADD COLUMN     "conquistas_sincronizadas_em" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "desafios_mensais" ADD COLUMN     "alvo" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "atual" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "dificuldade" "DificuldadeDesafio" NOT NULL DEFAULT 'FACIL',
ADD COLUMN     "modelo" VARCHAR(40),
ADD COLUMN     "recompensa_xp" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "status" "StatusDesafio" NOT NULL DEFAULT 'ATIVO';

-- CreateTable
CREATE TABLE "dias_ativos" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "dia" DATE NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dias_ativos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "perguntas_quiz" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(60) NOT NULL,
    "tema" VARCHAR(40) NOT NULL,
    "dificuldade" INTEGER NOT NULL DEFAULT 1,
    "tags" TEXT[],
    "enunciado" VARCHAR(400) NOT NULL,
    "alternativas" JSONB NOT NULL,
    "indice_correto" INTEGER NOT NULL DEFAULT 0,
    "explicacao" VARCHAR(600) NOT NULL,
    "tipo" "TipoPerguntaQuiz" NOT NULL DEFAULT 'FIXA',
    "modelo" JSONB,
    "ativa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "perguntas_quiz_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dicas_financeiras" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(60) NOT NULL,
    "tema" VARCHAR(40) NOT NULL,
    "tags" TEXT[],
    "texto" VARCHAR(400) NOT NULL,
    "ativa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "dicas_financeiras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quizzes_diarios" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "dia" DATE NOT NULL,
    "status" "StatusQuiz" NOT NULL DEFAULT 'PENDENTE',
    "acertos" INTEGER NOT NULL DEFAULT 0,
    "concluido_em" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quizzes_diarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "respostas_quiz" (
    "id" TEXT NOT NULL,
    "quiz_id" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL,
    "pergunta_id" TEXT,
    "tema" VARCHAR(40) NOT NULL,
    "snapshot" JSONB NOT NULL,
    "escolha" INTEGER,
    "correta" BOOLEAN,
    "respondida_em" TIMESTAMP(3),

    CONSTRAINT "respostas_quiz_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dias_ativos_usuario_id_dia_key" ON "dias_ativos"("usuario_id", "dia");

-- CreateIndex
CREATE UNIQUE INDEX "perguntas_quiz_codigo_key" ON "perguntas_quiz"("codigo");

-- CreateIndex
CREATE INDEX "perguntas_quiz_tema_idx" ON "perguntas_quiz"("tema");

-- CreateIndex
CREATE UNIQUE INDEX "dicas_financeiras_codigo_key" ON "dicas_financeiras"("codigo");

-- CreateIndex
CREATE INDEX "quizzes_diarios_usuario_id_status_idx" ON "quizzes_diarios"("usuario_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "quizzes_diarios_usuario_id_dia_key" ON "quizzes_diarios"("usuario_id", "dia");

-- CreateIndex
CREATE INDEX "respostas_quiz_pergunta_id_idx" ON "respostas_quiz"("pergunta_id");

-- CreateIndex
CREATE UNIQUE INDEX "respostas_quiz_quiz_id_ordem_key" ON "respostas_quiz"("quiz_id", "ordem");

-- AddForeignKey
ALTER TABLE "dias_ativos" ADD CONSTRAINT "dias_ativos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quizzes_diarios" ADD CONSTRAINT "quizzes_diarios_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "respostas_quiz" ADD CONSTRAINT "respostas_quiz_quiz_id_fkey" FOREIGN KEY ("quiz_id") REFERENCES "quizzes_diarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Backfill: dias com transação registrada contam como dias ativos (America/Sao_Paulo)
INSERT INTO "dias_ativos" ("id", "usuario_id", "dia")
SELECT 'da_' || md5(t."usuario_id" || d.dia::text), t."usuario_id", d.dia
FROM "transacoes" t
CROSS JOIN LATERAL (SELECT (t."criado_em" AT TIME ZONE 'UTC' AT TIME ZONE 'America/Sao_Paulo')::date AS dia) d
GROUP BY t."usuario_id", d.dia
ON CONFLICT ("usuario_id", "dia") DO NOTHING;

-- Desafios antigos: status a partir do booleano
UPDATE "desafios_mensais" SET "status" = 'CONCLUIDO' WHERE "concluido" = true;