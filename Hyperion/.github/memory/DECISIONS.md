# Decisions Log

Quick decisions that do not warrant a full ADR. For architecture, use `.github/docs/adr/`.

| ID | Date | Decision | Rationale |
|----|------|----------|-----------|
| D-001 | 2026-08-26 | Kit Hyperion nested (`kit.root: Hyperion`) | Evita poluir a raiz; cards/skills ficam sob `Hyperion/.github/` |
| D-002 | 2026-08-26 | Manter CI de produto (`ci.yml`, `security.yml`, `labeler.yml`) | Pipeline Pulso já cobre api/web; template `hyperion-product-ci` é genérico demais |
| D-003 | 2026-08-26 | `hyperion-sync-cards.yml` adaptado para paths `Hyperion/` | Templates stock assumem kit na raiz |
| D-004 | 2026-08-26 | Desligar `kit_validation` e `security_scan` do Hyperion no product CI | Validate do kit é para maintainers; security já existe no produto |
| D-005 | 2026-12-22 | Upgrade do Hyperion para `v0.3.0` + campos pt-BR no GitHub Project #26 | `Type` virou nome reservado no GitHub Projects V2; `fieldMap` migrado para `Tipo`, `Prioridade`, `Relator`, `Pai (Epic/Feature)`, `Data Limite` |
| D-006 | 2026-12-22 | Arquitetura $0 separada: Front na Vercel + API Node persistente no Render Free + Postgres no Neon | Elimina limite de 30s serverless da Vercel e viabiliza WebSocket persistente e consumidores RabbitMQ contínuos; `api-dev` hiberna quando ocioso para preservar a cota de 750h/mês |
| D-007 | 2026-12-22 | RabbitMQ (CloudAMQP Free) com 1 fila dedicada por job/evento + fallback direto (`publishOrRun`) | 16 filas organizadas sob 1 conexão TCP singleton (`prefetch` controlado + Topic Exchange + DLQ); se o broker cair, os jobs assumem localmente sem parar o sistema |
| D-008 | 2026-12-22 | Tempo real via WebSocket (`Socket.IO` + JWT) para Notificações e Chat de Grupos | Substitui o polling HTTP de 30s (`useNotifications`) e o `setInterval` do chat de grupos por salas `user:{id}` e `group:{grupoId}` |
| D-009 | 2026-12-22 | Roteador de IA com fallback (`aiProviderRouter`) para Chatbot e Insights | Pool de chaves Gemini como primário + fallback automático para provedor gratuito secundário (OpenRouter `openrouter/free`; Groq descartado em 2026-12-22 por falha no login da conta) sob erro `429`/timeout/5xx |
| D-010 | 2026-12-22 | Isolamento estrito `DEV` (Lab) vs `PROD` (`main`) + fluxo `dev → Sprint-X → card → Sprint-X → dev → main` | Branches de banco separadas no Neon, instâncias/vhosts isolados no CloudAMQP, serviços distintos no Render e ambientes distintos na Vercel |
| D-011 | 2026-12-22 | Transporte multimodal gratuito em Viagens (`RF-198` Voos, `RF-199` Ônibus/Buser, `RF-200` Trens) entra como trilha de estudo | Mantém estimativa atual intacta enquanto estudamos APIs 100% gratuitas ou agregador próprio antes de redesenhar back e front |
| D-012 | 2026-12-22 | App mobile em **React Native** (Android + iOS), distribuído por **APK direto na homepage** (sem lojas) por ora | Login Google nativo por ID token com clientes OAuth Android/iOS dev/prod; APK assinado com o keystore de upload (SHA-1 já registrado no cliente Android Prod). iOS não permite sideload livre: depende de conta Apple Developer/TestFlight (decidir depois) |
| D-013 | 2026-12-22 | Migrations automáticas por ambiente via prisma migrate deploy no start do Render (main→Neon production, dev→Neon dev) + job de CI que aplica todas as migrations em Postgres efêmero | Elimina execução manual na Neon; migration quebrada é barrada no PR |
| D-014 | 2026-12-22 | Specs BDD versionadas e aninhadas por épico (`plans/specs/PULSO-EPIC-NNN/PULSO-FEAT-NNN-slug/`) | Fase 6: specs retroativas de todas as features entregues viram a fonte da verdade do comportamento. Ajustes locais no kit: `Hyperion/.gitignore` deixa de ignorar `plans/specs/` e o `process-guard` procura specs também um nível abaixo (pasta do card pai). Reaplicar após `hyperion:upgrade` |
| D-015 | 2026-12-30 | O protótipo do redesign é a referência final do Pulso, mesmo que precise mudar back e front | Aprovado tela por tela pelo PO em 30/12/2026; fica em `Documentacao/05-Prototipos/Redesign` |
| D-016 | 2026-12-30 | Nada é lançado sem confirmação do usuário | O usuário precisa lembrar e anotar que pagou; vale para recorrência, débito automático e assinatura |
| D-017 | 2026-12-30 | As tags saem do produto | Categoria já resolve; menos campo para preencher |
| D-018 | 2026-12-30 | Investimentos e preços só com APIs gratuitas (Banco Central, Tesouro Transparente e brapi) | Custo zero; a licença da brapi no plano gratuito precisa ser confirmada antes de publicar |
| D-019 | 2026-12-30 | Redesign primeiro nas telas que existem (PULSO-EPIC-028), depois as funções novas de cada módulo | O usuário vê tudo novo sem esperar o back |

## Migration 2026-08-26

- Stack detectada: monorepo Node (api Jest + web Vitest/Vite)
- Cards: 244 validados, layout nested-by-parent
- Locale: pt-BR
- Próximo: `/sync` (board) ou `/refine` em novos itens
