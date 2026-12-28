-- Remove a revisão semanal guiada (RF-144). O resumo semanal por notificação (RF-227) continua.
DROP TABLE IF EXISTS "revisoes_semanais";

-- Avisos já enviados apontavam para a tela removida
UPDATE "notificacoes"
SET "link_acao" = '/insights', "titulo" = 'Resumo da sua semana'
WHERE "link_acao" = '/weekly-review';
