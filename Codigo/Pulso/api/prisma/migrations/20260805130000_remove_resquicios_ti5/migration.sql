-- Remove do banco compartilhado (Neon dev/prod) estruturas aplicadas por linhas paralelas (branch TI5-pack e
-- migrations locais nunca versionadas) que não fazem parte do produto principal. O histórico deste repositório
-- é a fonte da verdade. Todas as tabelas/colunas estavam vazias (verificado em 2026-12-22).
-- Em banco novo tudo aqui é no-op.

-- Freemium (20260826180000_add_plano_freemium, branch TI5-pack): o produto principal não terá plano premium.
ALTER TABLE "configuracoes_usuario" DROP COLUMN IF EXISTS "plano";
DROP TYPE IF EXISTS "Plano";

-- Chatbot com conversas (20261107120000_chatbot_conversas, nunca versionada): será recriado na Fase 4 (EPIC-015).
ALTER TABLE "mensagens_chat" DROP COLUMN IF EXISTS "conversa_id";
DROP TABLE IF EXISTS "conversas_chat";

-- Snapshots de insights (20261109120000_insight_snapshots, nunca versionada): será recriado na Fase 4 (EPIC-013).
DROP TABLE IF EXISTS "insight_snapshots";

-- Registros dessas migrations que não existem no repositório.
DELETE FROM "_prisma_migrations"
WHERE "migration_name" IN (
    '20260826180000_add_plano_freemium',
    '20261107120000_chatbot_conversas',
    '20261109120000_insight_snapshots'
);
