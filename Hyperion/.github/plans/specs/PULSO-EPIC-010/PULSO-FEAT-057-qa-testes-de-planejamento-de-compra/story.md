# QA — testes de planejamento de compra

- **Card:** PULSO-FEAT-057 · **Épico:** PULSO-EPIC-010 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum citado no card (regressão de RN-087–093)

## User Story
Como time do Pulso, quero suítes unitárias na API e no Web para o planejamento de compra, para detectar regressões nas fórmulas financeiras e no fluxo "Comprei!".

## Critérios de Aceite (alto nível)
- [x] API: suíte de utils (parcela, comprometimento, níveis, meses, inferência de categoria, dicas do dia)
- [x] API: suíte de service com sobra de 3 meses (RN-088) e conclusão de meta ao comprar (RN-093)
- [x] Web: suíte de utils (`calcComprometimentoParcela`, `getComprometimentoNivel`, `shouldShowImpactAlert`)
- [ ] API: cobertura de painel e CRUD no service (prometida na PULSO-TASK-116) — não implementada
- [ ] Testes de integração HTTP (rotas, autenticação, escopo por usuário) — inexistentes

## Fora de Escopo
- Testes de componentes React e E2E
- Testes do serviço de imagem (rede externa)
