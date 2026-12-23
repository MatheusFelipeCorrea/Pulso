# Saldo consolidado e contadores

- **Card:** PULSO-FEAT-066 · **Épico:** PULSO-EPIC-012 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-130, RF-131 · RN-080

## User Story
Como usuário com vários empréstimos, quero ver quanto me devem e quanto eu devo no total, além de quantas dívidas há em cada aba, para entender minha posição sem abrir item por item.

## Critérios de Aceite (alto nível)
- [x] `GET /api/dividas/resumo` devolve `meDevem` e `euDevo` como `{ total, quantidade }`, com `total` em string de 2 casas
- [x] Os totais somam o **saldo restante** (não o valor original) apenas de dívidas não quitadas
- [x] A quitação é sincronizada antes de agregar: dívida já totalmente paga sai do saldo
- [x] `contadores` traz `{ meDevem, euDevo, quitadas }` sobre todas as dívidas do usuário, usando a quitação efetiva (`isDividaQuitada`)
- [x] A listagem (`GET /api/dividas`) sincroniza a quitação antes de aplicar o filtro de aba
- [x] RN-080 fala em saldo consolidado "me devem − eu devo"; a API devolve `saldoLiquido` e a tela mostra o card "Saldo líquido" (PULSO-TASK-212)

## Fora de Escopo
- Renderização dos cards e badges de contagem (PULSO-FEAT-068)
- Histórico/gráficos de evolução do saldo
