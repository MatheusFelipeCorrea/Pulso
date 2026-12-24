-- CreateTable
CREATE TABLE "insights_mensais" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "mes_referencia" DATE NOT NULL,
    "payload" JSONB NOT NULL,
    "gerado_por" VARCHAR(20) NOT NULL,
    "provedor" VARCHAR(20),
    "modelo" VARCHAR(120),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "insights_mensais_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "insights_mensais_usuario_id_mes_referencia_key" ON "insights_mensais"("usuario_id", "mes_referencia");

-- AddForeignKey
ALTER TABLE "insights_mensais" ADD CONSTRAINT "insights_mensais_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

