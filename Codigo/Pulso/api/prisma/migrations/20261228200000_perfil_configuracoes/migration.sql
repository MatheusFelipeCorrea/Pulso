-- PULSO-EPIC-021: perfil e configurações (apenas colunas novas e opcionais)
ALTER TABLE "usuarios" ADD COLUMN "telefone" VARCHAR(20);
ALTER TABLE "usuarios" ADD COLUMN "senha_alterada_em" TIMESTAMP(3);

ALTER TABLE "tokens_renovacao" ADD COLUMN "sessao_id" VARCHAR(40);
ALTER TABLE "tokens_renovacao" ADD COLUMN "user_agent" VARCHAR(300);
ALTER TABLE "tokens_renovacao" ADD COLUMN "ip_mascarado" VARCHAR(45);
