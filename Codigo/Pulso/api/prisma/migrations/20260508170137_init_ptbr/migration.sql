-- Recriada em PULSO-TASK-183 (BUG-02).
-- Esta migration já estava aplicada nos bancos compartilhados (Neon dev/prod), mas nunca foi versionada:
-- o init criava tabelas em inglês e o restante do histórico assume os nomes em português.
-- Nos bancos existentes ela é ignorada (mesmo nome já registrado em _prisma_migrations);
-- em um banco novo ela converte o schema do init para o schema em português vigente em 2026-05-08.

-- CreateEnum
CREATE TYPE "ProvedorAuth" AS ENUM ('EMAIL', 'GOOGLE');

-- CreateEnum
CREATE TYPE "TipoTransacao" AS ENUM ('RECEITA', 'DESPESA');

-- CreateEnum
CREATE TYPE "TipoRecurso" AS ENUM ('DINHEIRO', 'VA', 'VR', 'VT');

-- CreateEnum
CREATE TYPE "StatusMeta" AS ENUM ('ATIVA', 'PAUSADA', 'CONCLUIDA', 'CANCELADA');

-- CreateEnum
CREATE TYPE "TipoMeta" AS ENUM ('CURTO_PRAZO', 'LONGO_PRAZO');

-- CreateEnum
CREATE TYPE "TipoCategoria" AS ENUM ('RECEITA', 'DESPESA');

-- CreateEnum
CREATE TYPE "CategoriaDespesaViagem" AS ENUM ('TRANSPORTE', 'HOSPEDAGEM', 'ALIMENTACAO', 'PASSEIOS', 'COMPRAS', 'OUTROS');

-- CreateEnum
CREATE TYPE "Tema" AS ENUM ('CLARO', 'ESCURO');

-- CreateEnum
CREATE TYPE "AntecedenciaLembrete" AS ENUM ('NO_DIA', 'UM_DIA', 'TRES_DIAS');

-- CreateEnum
CREATE TYPE "PapelGrupo" AS ENUM ('ADMIN', 'MEMBRO');

-- CreateEnum
CREATE TYPE "NivelFinanceiro" AS ENUM ('INICIANTE', 'CONSCIENTE', 'ESTRATEGISTA', 'INVESTIDOR');

-- DropForeignKey
ALTER TABLE "user_settings" DROP CONSTRAINT "user_settings_user_id_fkey";

-- DropForeignKey
ALTER TABLE "refresh_tokens" DROP CONSTRAINT "refresh_tokens_user_id_fkey";

-- DropForeignKey
ALTER TABLE "categories" DROP CONSTRAINT "categories_user_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_user_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_category_id_fkey";

-- DropForeignKey
ALTER TABLE "tags" DROP CONSTRAINT "tags_user_id_fkey";

-- DropForeignKey
ALTER TABLE "transaction_tags" DROP CONSTRAINT "transaction_tags_transaction_id_fkey";

-- DropForeignKey
ALTER TABLE "transaction_tags" DROP CONSTRAINT "transaction_tags_tag_id_fkey";

-- DropForeignKey
ALTER TABLE "goals" DROP CONSTRAINT "goals_user_id_fkey";

-- DropForeignKey
ALTER TABLE "goal_contributions" DROP CONSTRAINT "goal_contributions_goal_id_fkey";

-- DropForeignKey
ALTER TABLE "trips" DROP CONSTRAINT "trips_user_id_fkey";

-- DropForeignKey
ALTER TABLE "trips" DROP CONSTRAINT "trips_goal_id_fkey";

-- DropForeignKey
ALTER TABLE "trip_expenses" DROP CONSTRAINT "trip_expenses_trip_id_fkey";

-- DropForeignKey
ALTER TABLE "reminders" DROP CONSTRAINT "reminders_user_id_fkey";

-- DropForeignKey
ALTER TABLE "vt_sales" DROP CONSTRAINT "vt_sales_user_id_fkey";

-- DropForeignKey
ALTER TABLE "streaks" DROP CONSTRAINT "streaks_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_achievements" DROP CONSTRAINT "user_achievements_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_achievements" DROP CONSTRAINT "user_achievements_achievement_id_fkey";

-- AlterTable
ALTER TABLE "tags" DROP COLUMN "name",
DROP COLUMN "user_id",
ADD COLUMN     "nome" VARCHAR(40) NOT NULL,
ADD COLUMN     "usuario_id" TEXT NOT NULL;

-- DropTable
DROP TABLE "users";

-- DropTable
DROP TABLE "user_settings";

-- DropTable
DROP TABLE "refresh_tokens";

-- DropTable
DROP TABLE "categories";

-- DropTable
DROP TABLE "transactions";

-- DropTable
DROP TABLE "transaction_tags";

-- DropTable
DROP TABLE "goals";

-- DropTable
DROP TABLE "goal_contributions";

-- DropTable
DROP TABLE "trips";

-- DropTable
DROP TABLE "trip_expenses";

-- DropTable
DROP TABLE "reminders";

-- DropTable
DROP TABLE "vt_sales";

-- DropTable
DROP TABLE "streaks";

-- DropTable
DROP TABLE "achievements";

-- DropTable
DROP TABLE "user_achievements";

-- DropEnum
DROP TYPE "AuthProvider";

-- DropEnum
DROP TYPE "TransactionType";

-- DropEnum
DROP TYPE "ResourceType";

-- DropEnum
DROP TYPE "GoalStatus";

-- DropEnum
DROP TYPE "GoalType";

-- DropEnum
DROP TYPE "CategoryType";

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "nome" VARCHAR(120) NOT NULL,
    "email" VARCHAR(180) NOT NULL,
    "senha_hash" TEXT,
    "url_avatar" TEXT,
    "provedor_auth" "ProvedorAuth" NOT NULL DEFAULT 'EMAIL',
    "google_id" TEXT,
    "verificado" BOOLEAN NOT NULL DEFAULT false,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracoes_usuario" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "valor_salario" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "dia_salario" INTEGER NOT NULL DEFAULT 5,
    "valor_va" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "dia_va" INTEGER NOT NULL DEFAULT 5,
    "valor_vr" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "dia_vr" INTEGER NOT NULL DEFAULT 5,
    "valor_vt" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "dia_vt" INTEGER NOT NULL DEFAULT 5,
    "dias_intervalo_venda_vt" INTEGER NOT NULL DEFAULT 30,
    "tema" "Tema" NOT NULL DEFAULT 'CLARO',
    "gamificacao_ativa" BOOLEAN NOT NULL DEFAULT true,
    "google_calendar_ativo" BOOLEAN NOT NULL DEFAULT false,
    "tokens_google" JSONB,
    "limite_gastos" DECIMAL(12,2),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "configuracoes_usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tokens_renovacao" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expira_em" TIMESTAMP(3) NOT NULL,
    "revogado" BOOLEAN NOT NULL DEFAULT false,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revogado_em" TIMESTAMP(3),

    CONSTRAINT "tokens_renovacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias" (
    "id" TEXT NOT NULL,
    "nome" VARCHAR(60) NOT NULL,
    "icone" VARCHAR(40),
    "cor" VARCHAR(7) NOT NULL DEFAULT '#7C3AED',
    "tipo" "TipoCategoria" NOT NULL,
    "padrao" BOOLEAN NOT NULL DEFAULT false,
    "usuario_id" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transacoes" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "categoria_id" TEXT NOT NULL,
    "tipo" "TipoTransacao" NOT NULL,
    "recurso" "TipoRecurso" NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "descricao" VARCHAR(255),
    "data" TIMESTAMP(3) NOT NULL,
    "recorrente" BOOLEAN NOT NULL DEFAULT false,
    "regra_recorrencia" TEXT,
    "pai_id" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transacoes_tags" (
    "transacao_id" TEXT NOT NULL,
    "tag_id" TEXT NOT NULL,

    CONSTRAINT "transacoes_tags_pkey" PRIMARY KEY ("transacao_id","tag_id")
);

-- CreateTable
CREATE TABLE "metas" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "valor_alvo" DECIMAL(12,2) NOT NULL,
    "valor_atual" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "prazo" TIMESTAMP(3) NOT NULL,
    "tipo" "TipoMeta" NOT NULL,
    "status" "StatusMeta" NOT NULL DEFAULT 'ATIVA',
    "descricao" VARCHAR(500),
    "concluida_em" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "metas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aportes_meta" (
    "id" TEXT NOT NULL,
    "meta_id" TEXT NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "aportes_meta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "viagens" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "destino" VARCHAR(120) NOT NULL,
    "moeda" VARCHAR(3) NOT NULL,
    "data_prevista" TIMESTAMP(3) NOT NULL,
    "meta_id" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "viagens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "despesas_viagem" (
    "id" TEXT NOT NULL,
    "viagem_id" TEXT NOT NULL,
    "categoria" "CategoriaDespesaViagem" NOT NULL,
    "categoria_id" TEXT,
    "descricao" VARCHAR(255),
    "valor_estimado" DECIMAL(12,2) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "despesas_viagem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "moedas_favoritas" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "codigo" VARCHAR(3) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "moedas_favoritas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lembretes" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "titulo" VARCHAR(120) NOT NULL,
    "valor" DECIMAL(12,2),
    "data_vencimento" TIMESTAMP(3) NOT NULL,
    "antecedencia" "AntecedenciaLembrete" NOT NULL DEFAULT 'UM_DIA',
    "google_event_id" TEXT,
    "sincronizado" BOOLEAN NOT NULL DEFAULT false,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lembretes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vendas_vt" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "nome_comprador" VARCHAR(120) NOT NULL,
    "data_venda" TIMESTAMP(3) NOT NULL,
    "valor_nominal" DECIMAL(12,2) NOT NULL,
    "valor_recebido" DECIMAL(12,2) NOT NULL,
    "proxima_data_venda" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vendas_vt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usos_vt" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "valor_por_passagem" DECIMAL(10,2) NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usos_vt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sequencias" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "sequencia_atual" INTEGER NOT NULL DEFAULT 0,
    "maior_sequencia" INTEGER NOT NULL DEFAULT 0,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "nivel" "NivelFinanceiro" NOT NULL DEFAULT 'INICIANTE',
    "ultima_atividade" TIMESTAMP(3),
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sequencias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conquistas" (
    "id" TEXT NOT NULL,
    "codigo" VARCHAR(60) NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "descricao" VARCHAR(255) NOT NULL,
    "icone" VARCHAR(40) NOT NULL,
    "criterio" JSONB NOT NULL,
    "recompensa_xp" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "conquistas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "conquistas_usuario" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "conquista_id" TEXT NOT NULL,
    "desbloqueada_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conquistas_usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "desafios_mensais" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "titulo" VARCHAR(120) NOT NULL,
    "descricao" VARCHAR(500) NOT NULL,
    "criterio" JSONB NOT NULL,
    "mes" INTEGER NOT NULL,
    "ano" INTEGER NOT NULL,
    "progresso" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "concluido" BOOLEAN NOT NULL DEFAULT false,
    "concluido_em" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "desafios_mensais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mensagens_chat" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "papel" VARCHAR(20) NOT NULL,
    "conteudo" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mensagens_chat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historico_score" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "detalhes" JSONB,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historico_score_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grupos" (
    "id" TEXT NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "descricao" VARCHAR(500),
    "codigo_convite" TEXT NOT NULL,
    "criador_id" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "grupos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "membros_grupo" (
    "id" TEXT NOT NULL,
    "grupo_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "papel" "PapelGrupo" NOT NULL DEFAULT 'MEMBRO',
    "entrou_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "membros_grupo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "viagens_grupo" (
    "id" TEXT NOT NULL,
    "grupo_id" TEXT NOT NULL,
    "destino" VARCHAR(120) NOT NULL,
    "moeda" VARCHAR(3) NOT NULL,
    "data_prevista" TIMESTAMP(3) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "viagens_grupo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "despesas_viagem_grupo" (
    "id" TEXT NOT NULL,
    "viagem_grupo_id" TEXT NOT NULL,
    "adicionado_por_id" TEXT NOT NULL,
    "categoria" "CategoriaDespesaViagem" NOT NULL,
    "descricao" VARCHAR(255),
    "valor_estimado" DECIMAL(12,2) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "despesas_viagem_grupo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "metas_grupo" (
    "id" TEXT NOT NULL,
    "grupo_id" TEXT NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "valor_alvo" DECIMAL(12,2) NOT NULL,
    "valor_atual" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "prazo" TIMESTAMP(3) NOT NULL,
    "status" "StatusMeta" NOT NULL DEFAULT 'ATIVA',
    "descricao" VARCHAR(500),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "metas_grupo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aportes_meta_grupo" (
    "id" TEXT NOT NULL,
    "meta_grupo_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "aportes_meta_grupo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mensagens_chat_grupo" (
    "id" TEXT NOT NULL,
    "grupo_id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "conteudo" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mensagens_chat_grupo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_google_id_key" ON "usuarios"("google_id");

-- CreateIndex
CREATE INDEX "usuarios_email_idx" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "configuracoes_usuario_usuario_id_key" ON "configuracoes_usuario"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "tokens_renovacao_token_key" ON "tokens_renovacao"("token");

-- CreateIndex
CREATE INDEX "tokens_renovacao_usuario_id_idx" ON "tokens_renovacao"("usuario_id");

-- CreateIndex
CREATE INDEX "tokens_renovacao_expira_em_idx" ON "tokens_renovacao"("expira_em");

-- CreateIndex
CREATE INDEX "categorias_usuario_id_idx" ON "categorias"("usuario_id");

-- CreateIndex
CREATE INDEX "categorias_tipo_idx" ON "categorias"("tipo");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_usuario_id_nome_tipo_key" ON "categorias"("usuario_id", "nome", "tipo");

-- CreateIndex
CREATE INDEX "transacoes_usuario_id_data_idx" ON "transacoes"("usuario_id", "data" DESC);

-- CreateIndex
CREATE INDEX "transacoes_usuario_id_categoria_id_idx" ON "transacoes"("usuario_id", "categoria_id");

-- CreateIndex
CREATE INDEX "transacoes_usuario_id_tipo_idx" ON "transacoes"("usuario_id", "tipo");

-- CreateIndex
CREATE INDEX "transacoes_usuario_id_recurso_idx" ON "transacoes"("usuario_id", "recurso");

-- CreateIndex
CREATE INDEX "transacoes_usuario_id_recorrente_idx" ON "transacoes"("usuario_id", "recorrente");

-- CreateIndex
CREATE INDEX "transacoes_tags_tag_id_idx" ON "transacoes_tags"("tag_id");

-- CreateIndex
CREATE INDEX "metas_usuario_id_status_idx" ON "metas"("usuario_id", "status");

-- CreateIndex
CREATE INDEX "metas_usuario_id_prazo_idx" ON "metas"("usuario_id", "prazo");

-- CreateIndex
CREATE INDEX "aportes_meta_meta_id_data_idx" ON "aportes_meta"("meta_id", "data" DESC);

-- CreateIndex
CREATE INDEX "viagens_usuario_id_data_prevista_idx" ON "viagens"("usuario_id", "data_prevista");

-- CreateIndex
CREATE INDEX "despesas_viagem_viagem_id_idx" ON "despesas_viagem"("viagem_id");

-- CreateIndex
CREATE INDEX "moedas_favoritas_usuario_id_idx" ON "moedas_favoritas"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "moedas_favoritas_usuario_id_codigo_key" ON "moedas_favoritas"("usuario_id", "codigo");

-- CreateIndex
CREATE INDEX "lembretes_usuario_id_data_vencimento_idx" ON "lembretes"("usuario_id", "data_vencimento");

-- CreateIndex
CREATE INDEX "lembretes_sincronizado_idx" ON "lembretes"("sincronizado");

-- CreateIndex
CREATE INDEX "vendas_vt_usuario_id_data_venda_idx" ON "vendas_vt"("usuario_id", "data_venda" DESC);

-- CreateIndex
CREATE INDEX "usos_vt_usuario_id_data_idx" ON "usos_vt"("usuario_id", "data" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "sequencias_usuario_id_key" ON "sequencias"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "conquistas_codigo_key" ON "conquistas"("codigo");

-- CreateIndex
CREATE INDEX "conquistas_usuario_usuario_id_idx" ON "conquistas_usuario"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "conquistas_usuario_usuario_id_conquista_id_key" ON "conquistas_usuario"("usuario_id", "conquista_id");

-- CreateIndex
CREATE INDEX "desafios_mensais_usuario_id_idx" ON "desafios_mensais"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "desafios_mensais_usuario_id_mes_ano_key" ON "desafios_mensais"("usuario_id", "mes", "ano");

-- CreateIndex
CREATE INDEX "mensagens_chat_usuario_id_criado_em_idx" ON "mensagens_chat"("usuario_id", "criado_em" DESC);

-- CreateIndex
CREATE INDEX "historico_score_usuario_id_criado_em_idx" ON "historico_score"("usuario_id", "criado_em" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "grupos_codigo_convite_key" ON "grupos"("codigo_convite");

-- CreateIndex
CREATE INDEX "grupos_criador_id_idx" ON "grupos"("criador_id");

-- CreateIndex
CREATE INDEX "membros_grupo_usuario_id_idx" ON "membros_grupo"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "membros_grupo_grupo_id_usuario_id_key" ON "membros_grupo"("grupo_id", "usuario_id");

-- CreateIndex
CREATE INDEX "viagens_grupo_grupo_id_idx" ON "viagens_grupo"("grupo_id");

-- CreateIndex
CREATE INDEX "despesas_viagem_grupo_viagem_grupo_id_idx" ON "despesas_viagem_grupo"("viagem_grupo_id");

-- CreateIndex
CREATE INDEX "metas_grupo_grupo_id_status_idx" ON "metas_grupo"("grupo_id", "status");

-- CreateIndex
CREATE INDEX "aportes_meta_grupo_meta_grupo_id_data_idx" ON "aportes_meta_grupo"("meta_grupo_id", "data" DESC);

-- CreateIndex
CREATE INDEX "aportes_meta_grupo_usuario_id_idx" ON "aportes_meta_grupo"("usuario_id");

-- CreateIndex
CREATE INDEX "mensagens_chat_grupo_grupo_id_criado_em_idx" ON "mensagens_chat_grupo"("grupo_id", "criado_em" DESC);

-- CreateIndex
CREATE INDEX "tags_usuario_id_idx" ON "tags"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "tags_usuario_id_nome_key" ON "tags"("usuario_id", "nome");

-- AddForeignKey
ALTER TABLE "configuracoes_usuario" ADD CONSTRAINT "configuracoes_usuario_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tokens_renovacao" ADD CONSTRAINT "tokens_renovacao_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "categorias" ADD CONSTRAINT "categorias_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transacoes" ADD CONSTRAINT "transacoes_pai_id_fkey" FOREIGN KEY ("pai_id") REFERENCES "transacoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tags" ADD CONSTRAINT "tags_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transacoes_tags" ADD CONSTRAINT "transacoes_tags_transacao_id_fkey" FOREIGN KEY ("transacao_id") REFERENCES "transacoes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transacoes_tags" ADD CONSTRAINT "transacoes_tags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "metas" ADD CONSTRAINT "metas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aportes_meta" ADD CONSTRAINT "aportes_meta_meta_id_fkey" FOREIGN KEY ("meta_id") REFERENCES "metas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viagens" ADD CONSTRAINT "viagens_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viagens" ADD CONSTRAINT "viagens_meta_id_fkey" FOREIGN KEY ("meta_id") REFERENCES "metas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "despesas_viagem" ADD CONSTRAINT "despesas_viagem_viagem_id_fkey" FOREIGN KEY ("viagem_id") REFERENCES "viagens"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "despesas_viagem" ADD CONSTRAINT "despesas_viagem_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "moedas_favoritas" ADD CONSTRAINT "moedas_favoritas_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lembretes" ADD CONSTRAINT "lembretes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vendas_vt" ADD CONSTRAINT "vendas_vt_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usos_vt" ADD CONSTRAINT "usos_vt_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sequencias" ADD CONSTRAINT "sequencias_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conquistas_usuario" ADD CONSTRAINT "conquistas_usuario_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conquistas_usuario" ADD CONSTRAINT "conquistas_usuario_conquista_id_fkey" FOREIGN KEY ("conquista_id") REFERENCES "conquistas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "desafios_mensais" ADD CONSTRAINT "desafios_mensais_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensagens_chat" ADD CONSTRAINT "mensagens_chat_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico_score" ADD CONSTRAINT "historico_score_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "grupos" ADD CONSTRAINT "grupos_criador_id_fkey" FOREIGN KEY ("criador_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membros_grupo" ADD CONSTRAINT "membros_grupo_grupo_id_fkey" FOREIGN KEY ("grupo_id") REFERENCES "grupos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "membros_grupo" ADD CONSTRAINT "membros_grupo_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "viagens_grupo" ADD CONSTRAINT "viagens_grupo_grupo_id_fkey" FOREIGN KEY ("grupo_id") REFERENCES "grupos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "despesas_viagem_grupo" ADD CONSTRAINT "despesas_viagem_grupo_viagem_grupo_id_fkey" FOREIGN KEY ("viagem_grupo_id") REFERENCES "viagens_grupo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "despesas_viagem_grupo" ADD CONSTRAINT "despesas_viagem_grupo_adicionado_por_id_fkey" FOREIGN KEY ("adicionado_por_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "metas_grupo" ADD CONSTRAINT "metas_grupo_grupo_id_fkey" FOREIGN KEY ("grupo_id") REFERENCES "grupos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aportes_meta_grupo" ADD CONSTRAINT "aportes_meta_grupo_meta_grupo_id_fkey" FOREIGN KEY ("meta_grupo_id") REFERENCES "metas_grupo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aportes_meta_grupo" ADD CONSTRAINT "aportes_meta_grupo_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensagens_chat_grupo" ADD CONSTRAINT "mensagens_chat_grupo_grupo_id_fkey" FOREIGN KEY ("grupo_id") REFERENCES "grupos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mensagens_chat_grupo" ADD CONSTRAINT "mensagens_chat_grupo_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

