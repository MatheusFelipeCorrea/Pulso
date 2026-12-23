# Rateio igual e personalizado

- **Card:** PULSO-FEAT-059 · **Épico:** PULSO-EPIC-011 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-116 · RF-117 · RN-082 · RN-083 · RNF-016

## User Story
Como organizador de uma despesa compartilhada, quero que o sistema calcule quanto cada participante deve — em partes iguais ou com valores definidos por mim — sem perder centavos, para cobrar valores justos e exatos.

## Critérios de Aceite (alto nível)
- [x] `IGUAL`: total ÷ N participantes (outros + "Você") em centavos inteiros; o resto vai, um centavo cada, para os primeiros da lista (RN-082).
- [x] `PERSONALIZADA`: soma dos valores dos outros + `valorOrganizador` precisa bater com o total em centavos (RN-083).
- [x] Valores > 0 para todos na personalizada.
- [x] Nomes únicos (case-insensitive) e diferentes de "Você".
- [x] `pagoPor` deve ser um participante (por nome) ou `VOCE`; quem pagou a conta nasce `PAGO`.
- [x] Valores persistidos em `Decimal(12,2)` (RNF-016).

## Fora de Escopo
- Divisão por percentual: não implementada (a nota de RF-095 a remete a este módulo, mas nenhum card do épico a inclui).
- Persistência e rotas HTTP (PULSO-FEAT-058).
