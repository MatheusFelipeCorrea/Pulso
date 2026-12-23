# Categorias, tags e sugestão automática

- **Card:** PULSO-FEAT-013 · **Épico:** PULSO-EPIC-003 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-017 · RF-018 · RF-019 · RF-025 · RF-141

## User Story
Como estudante usuário do Pulso, quero organizar minhas transações com categorias (padrão e personalizadas) e tags, receber uma sugestão de categoria ao digitar a descrição e ser impedido de usar um vale em categoria incompatível, para classificar gastos rapidamente e sem erros de benefício.

## Critérios de Aceite (alto nível)
- [x] Categorias padrão são criadas no cadastro (`seedCategoriasPadrao`) e garantidas novamente ao listar/criar categorias.
- [x] Usuário cria, edita e exclui categorias personalizadas (nome único por tipo; ícone e cor de catálogo); categorias padrão não podem ser editadas nem excluídas; categoria em uso não pode ser excluída.
- [x] Categoria de DESPESA pode ter preset `grupoBeneficio` (`ALIMENTACAO`, `COMPRAS`, `TRANSPORTE`) que define quais vales aceita.
- [x] Transação aceita N tags; criar tag com nome já existente (ignorando maiúsculas/minúsculas) reaproveita a tag existente.
- [x] `GET /api/transacoes/sugestao-categoria` sugere `categoriaId` por similaridade (Dice sobre bigramas, limiar 0,35) com o histórico do usuário do mesmo tipo; o formulário aplica após 400 ms com descrição ≥ 3 caracteres, só na criação.
- [x] Despesa com VT em categoria de alimentação retorna `400` com mensagem explicativa (RF-025); VA/VR/VT também são restringidos por grupo (validação espelhada no front).
- [ ] Unicidade de tag na **edição**: renomear uma tag não verifica duplicidade case-insensitive (só a constraint `[usuarioId, nome]` do banco, sensível a caixa).

## Fora de Escopo
- Motor de categorização da importação de extratos (reaproveita a sugestão, mas é outro épico).
- Orçamentos por categoria.
