-- PULSO-EPIC-021: notificações por categoria e participação no ranking
ALTER TABLE "configuracoes_usuario" ADD COLUMN "notificacoes_desativadas" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "configuracoes_usuario" ADD COLUMN "participa_ranking" BOOLEAN NOT NULL DEFAULT true;
