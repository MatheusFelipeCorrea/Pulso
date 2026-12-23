-- CreateIndex (RN-072: uma meta só pode estar vinculada a uma viagem)
-- PULSO-TASK-183 (BUG-02): a migration 20260616120000_viagens já cria um índice PARCIAL com este mesmo nome;
-- o schema exige o único completo, então troca-se um pelo outro (nos bancos existentes esta migration já foi aplicada).
DROP INDEX IF EXISTS "viagens_meta_id_key";
CREATE UNIQUE INDEX IF NOT EXISTS "viagens_meta_id_key" ON "viagens"("meta_id");
