# Observabilidade, documentação e testes de contrato da mensageria

- **Card:** PULSO-FEAT-083 · **Épico:** PULSO-EPIC-014 · **Sprint:** Sprint-8
- **Entregue em:** PR #619
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RNF-017 · RNF-021 (refs do épico) · decisões D-007, D-008, D-010

## User Story
Como pessoa que opera o Pulso, quero ver no health o estado do broker e do WebSocket e ter a mensageria documentada e testada, para diagnosticar problemas sem que a indisponibilidade do RabbitMQ derrube a API.

## Critérios de Aceite (alto nível)
- [x] `GET /api/health` responde sempre `200` com `status: 'ok'`, `broker` (`up` | `down` | `connecting` | `disabled`) e `websocket: { status, conexoes }`.
- [x] Health não depende do broker: com RabbitMQ fora continua `200`.
- [x] Documentação atualizada: `Hospedagem.md` (CloudAMQP, prefixos, health) e diagramas de implantação e de sequência com RabbitMQ/Socket.IO.
- [x] Testes automatizados cobrindo o fallback sem broker (publisher, dispatcher, jobs e eventos).
- [ ] Coleção Postman versionada no repositório: a coleção *Pulso API — Smoke & Contract* é citada em `Hospedagem.md`, mas não há arquivo de coleção no repo.

## Fora de Escopo
- Métricas/alertas externos (dashboards, APM).
- Monitoramento da DLQ.
