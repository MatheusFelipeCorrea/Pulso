# Backend — API de moedas

- **Card:** PULSO-FEAT-023 · **Épico:** PULSO-EPIC-005 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-033 · RF-034 · RF-035 · RF-036 · RN-070 · RN-071

## User Story
Como usuário autenticado, quero consultar cotações, converter valores, ver o histórico de câmbio e manter moedas favoritas, para acompanhar o câmbio ao planejar viagens.

## Critérios de Aceite (alto nível)
- [x] `GET /api/moedas/catalogo` lista as moedas suportadas.
- [x] `GET /api/moedas/cotacoes?codigos=USD,EUR` retorna `{ cotacoes: [{ code, name, symbol, bid, pctChange, updatedAt }], atualizadoEm }`; sem `codigos`, cota todas as moedas do catálogo exceto BRL.
- [x] `GET /api/moedas/converter?valor=&de=&para=` converte via BRL (par cruzado quando nenhuma ponta é BRL) e retorna `valorConvertido`, `taxa` e `atualizadoEm`.
- [x] `GET /api/moedas/historico?codigo=&dias=` (7 a 90 dias) retorna pontos + resumo `atual/minima/maxima/variacao`, com o ponto de hoje sobrescrito pela cotação ao vivo.
- [x] Favoritas: `GET` (semeia USD, EUR, GBP, ARS na primeira listagem), `POST` (limite de 8; duplicada → `409`) e `DELETE /:codigo`.
- [x] Cache de 5 min por instância no `awesomeApiProvider`, com fallback para Frankfurter.
- [x] Todas as rotas exigem autenticação.

## Fora de Escopo
- Cache compartilhado (Redis) de cotações — evolução T5 citada no épico.
- Telas de moedas (PULSO-FEAT-027).
