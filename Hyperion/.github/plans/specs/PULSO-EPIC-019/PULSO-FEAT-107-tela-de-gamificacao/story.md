# Tela de Gamificação (/achievements)

## Discovery
Épico: `PULSO-EPIC-019` (Gamificação) · Card: `PULSO-FEAT-107` · Tasks: `PULSO-TASK-264` (página e cards), `PULSO-TASK-265` (vitrine e painel), `PULSO-TASK-266` (dica, quiz e XP), `PULSO-TASK-267` (módulo opcional, estados e testes). O card "Continue assim!" da sidebar não existe no código, então não há o que ajustar.

## User Story
Como usuário do Pulso,
quero ver meu progresso de gamificação em uma tela só,
para acompanhar sequência, elo, conquistas, desafio, dica, quiz e XP.

## Acceptance Criteria (high-level)
- [x] Rota `/achievements` real; notificações `CONQUISTA` e `STREAK` abrem a tela
- [x] Linha 1: Sequência, Nível financeiro e Conquistas; linha 2: Desafio do mês; linha 3: Vitrine; linha 4: Dica, Quiz e Histórico de XP
- [x] Vitrine com duas faixas em loop (sentidos opostos), só `transform`, pausa no hover, no foco e no botão; cópias do loop `aria-hidden` + `inert`
- [x] `prefers-reduced-motion`: sem loop, faixa estática rolável e sem as cópias
- [x] Painel "Ver todas": filtros de status, categoria e raridade, busca sem acento, contador por categoria e detalhe da conquista
- [x] Card do quiz em 3 estados (pendente, em andamento, concluído) abrindo o modal; a tela recarrega ao fechar
- [x] Interruptor "Gamificação ativa" com confirmação ao desligar; módulo desligado mostra o convite para ativar e o menu continua visível
- [x] Cada bloco tem carregamento, vazio e erro com "Tentar novamente", sem derrubar os outros
- [x] Grid 3 → 2 → 1 colunas, temas claro e escuro, foco visível

## Out of Scope
- App mobile (adiado)
- Configurações de gamificação dentro de Perfil (módulo 10)

## Decisões técnicas
- A faixa usa `margin-right` (e não `gap`) nos itens para o deslocamento de −50% fechar o loop sem salto.
- O hook `useGamification` carrega resumo, histórico e catálogo separados: um que falha não derruba os outros; após ligar/desligar, recarrega em silêncio.
- O resumo (`GET /resumo`) traz `desafio`, `quizHoje` e `dica`, cada um isolado por `semFalhar`.
