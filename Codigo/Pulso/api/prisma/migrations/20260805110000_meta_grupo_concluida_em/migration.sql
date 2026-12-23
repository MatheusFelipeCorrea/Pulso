-- PULSO-TASK-180 (BUG-01): grupoRepository.criarAporte grava "concluidaEm" ao atingir o alvo (RN-119),
-- mas a coluna não existia em metas_grupo: o update falhava, o aporte era revertido e META_ATINGIDA nunca saía.
ALTER TABLE "metas_grupo" ADD COLUMN IF NOT EXISTS "concluida_em" TIMESTAMP(3);
