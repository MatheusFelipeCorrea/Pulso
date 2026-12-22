# Página dashboard, saldos e recursos

- **Card:** PULSO-FEAT-007 · **Épico:** PULSO-EPIC-002 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-007 · RF-008

## User Story
Como usuário autenticado, quero ver meu saldo total e os saldos separados por Dinheiro, VA, VR e VT (com sugestão diária de VR), para entender minha disponibilidade financeira.

## Critérios de Aceite (alto nível)
- [x] `/dashboard` é rota protegida (`ProtectedRoute` + `MainLayout`) e destino pós-login (`DEFAULT_AUTHENTICATED_ROUTE = '/dashboard'`).
- [x] Ao abrir, mostra loading e chama `GET /dashboard?mes=YYYY-MM`; a request anterior é cancelada com `AbortController` ao mudar o período ou desmontar.
- [x] Header com "Olá, {primeiro nome}! 👋", subtítulo do mês e botão "Importar extrato".
- [x] Card principal "Saldo total disponível" em BRL + badge "X% vs. mês anterior" quando `variacao.tipo === 'percentual'`.
- [x] Um `ResourceCard` por recurso com ícone, label e cor de `resourceConfig.js`; VR mostra sugestão diária.
- [x] Trilho horizontal com botões anterior/próximo quando há overflow.
- [ ] Hint de VR no formato "≈ R$ X/dia útil restante": o código exibe "R$ X/dia".

## Fora de Escopo
- Cálculo dos saldos no backend (PULSO-FEAT-006).
- Gráficos, widgets e importação (PULSO-FEAT-008, 009, 010).
