-- PULSO-FEAT-151: aceite dos termos, tokens guardados como resumo e código de convite maior
ALTER TABLE "usuarios" ADD COLUMN "termos_aceitos_em" TIMESTAMP(3);
ALTER TABLE "usuarios" ADD COLUMN "termos_versao" VARCHAR(20);

-- Troca o valor pelo SHA-256 dele: sessões abertas e links já enviados continuam valendo
UPDATE "tokens_renovacao" SET "token" = encode(sha256(convert_to("token", 'UTF8')), 'hex');
UPDATE "usuarios" SET "token_verificacao_email" = encode(sha256(convert_to("token_verificacao_email", 'UTF8')), 'hex')
WHERE "token_verificacao_email" IS NOT NULL;
UPDATE "usuarios" SET "token_reset_senha" = encode(sha256(convert_to("token_reset_senha", 'UTF8')), 'hex')
WHERE "token_reset_senha" IS NOT NULL;

-- Código de convite passa de 4 para 8 caracteres
UPDATE "grupos" SET "codigo_convite" = 'PULSO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
