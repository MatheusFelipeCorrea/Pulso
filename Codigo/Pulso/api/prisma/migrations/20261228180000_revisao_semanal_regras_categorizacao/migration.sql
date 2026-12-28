-- RF-159: regras de categorização aprendidas com os ajustes do usuário
CREATE TABLE "regras_categorizacao" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "tipo" "TipoTransacao" NOT NULL,
    "chave" VARCHAR(120) NOT NULL,
    "categoria_id" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "regras_categorizacao_pkey" PRIMARY KEY ("id")
);

-- RF-144: revisão semanal guiada
CREATE TABLE "revisoes_semanais" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "semana_inicio" DATE NOT NULL,
    "transacoes_confirmadas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "concluida_em" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "revisoes_semanais_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "regras_categorizacao_usuario_id_tipo_chave_key" ON "regras_categorizacao"("usuario_id", "tipo", "chave");
CREATE UNIQUE INDEX "revisoes_semanais_usuario_id_semana_inicio_key" ON "revisoes_semanais"("usuario_id", "semana_inicio");

ALTER TABLE "regras_categorizacao" ADD CONSTRAINT "regras_categorizacao_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "regras_categorizacao" ADD CONSTRAINT "regras_categorizacao_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "revisoes_semanais" ADD CONSTRAINT "revisoes_semanais_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
