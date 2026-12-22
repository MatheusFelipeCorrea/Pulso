# Spec BDD — Metas compartilhadas e aportes

## Feature: Metas do grupo e aportes individuais

### Scenario 1: Criar metas em lote
Given um grupo com 0 metas ativas e o admin do grupo autenticado
When ele envia `POST /api/grupos/:id/metas` com 2 metas `{ nome, valorAlvo, prazo }`
Then a API responde 201 com `metasLista` contendo as 2 metas `ATIVA`
And os demais membros recebem `GRUPO_ATIVIDADE` "<nome> criou 2 metas no grupo."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Aporte rastreado por membro
Given uma meta ativa com `valorAlvo` 1000 e `valorAtual` 0
When o membro A envia `POST /api/grupos/:id/metas/:metaId/aportes` com `{ "valor": 200, "data": "2026-12-01" }`
Then a API responde 201, `valorAtual` é `"200.00"`, `percentual` é 20
And `aportesPorMembro` traz A com `total: "200.00"`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Auto-conclusão da meta (RN-119)
Given uma meta ativa com `valorAlvo` 1000 e soma de aportes 900
When um membro aporta 100
Then a meta passa a `CONCLUIDA`
And todos os membros, inclusive quem aportou, recebem `META_ATINGIDA` "Meta \"<nome>\" concluída!" com `metadados.escopo: "GRUPO"`
- **Evidência:** `Codigo/Pulso/api/tests/unit/repositories/grupoRepository.criarAporte.test.js` › "conclui a meta e grava concluidaEm quando o aporte atinge o alvo", "não notifica de novo quando a meta já estava concluída". ✅ Corrigido (PULSO-TASK-180): a migration `20260805110000_meta_grupo_concluida_em` adiciona `concluida_em` a `metas_grupo` e o model `MetaGrupo` passou a ter `concluidaEm`; antes o update era rejeitado e o aporte revertido.

### Scenario 4: Limite de 5 metas ativas
Given um grupo com 4 metas ativas
When um membro tenta criar 2 metas
Then a API responde 400 "Só é possível ter 5 metas ativas (restam 1)"
And com 5 ativas a resposta é 400 "O grupo já possui o máximo de 5 metas ativas"
And a recontagem dentro da transação `Serializable` garante o limite em chamadas concorrentes
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Validações de meta e de aporte
Given um membro do grupo
When ele envia `metas` vazio ou com mais de 5 itens, ou `valorAlvo` ≤ 0
Then a API responde 400 (validação Zod)
When ele envia aporte com `valor` ≤ 0 ou sem `data`
Then a API responde 400
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Aporte em meta concluída ou de outro grupo
Given uma meta `CONCLUIDA` ou um `metaId` que não pertence ao grupo
When um membro tenta aportar
Then a API responde 404 "Meta do grupo não encontrada"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Só o admin cria metas; membro comum segue aportando (RN-114)
Given um membro com papel `MEMBRO` no grupo
When ele envia `POST /api/grupos/:id/metas`
Then a API responde 403 "Apenas administradores podem realizar esta ação" e nenhuma meta é criada
And no front os botões "Nova meta" e "Criar meta do grupo" não aparecem para ele
When ele envia `POST /api/grupos/:id/metas/:metaId/aportes` com um valor válido
Then o aporte é registrado normalmente
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "membro comum não cria metas (403)", "membro comum continua registrando aporte em meta do grupo"; `Codigo/Pulso/web/tests/unit/components/groupDetailAdminControls.test.jsx` (PULSO-TASK-178)

### Scenario 7: Não membro não cria metas nem aporta
Given um usuário que não participa do grupo
When ele chama `POST /api/grupos/:id/metas` ou `POST /api/grupos/:id/metas/:metaId/aportes`
Then a API responde 404 "Grupo não encontrado"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
