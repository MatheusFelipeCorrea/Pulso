# 🎨 Pulso — Sistema de Cores

> **Referência atual:** o [protótipo do redesign](./Redesign/README.md), aprovado em 30/12/2026. As imagens das pastas Auth e Financeiro são do visual antigo e ficam só como histórico.

---

## 🌗 Cores Base (Light vs Dark)

Valores do redesign, em vigor desde 31/12/2026. A fonte é `Codigo/Pulso/web/src/design-system/styles/tokens.css`; use sempre a variável, nunca o código da cor.

| Uso | Variável | ☀️ Light | 🌙 Dark |
|---|---|---|---|
| Fundo da tela | `--ds-color-background` | `#F4F4F5` | `#09090B` |
| Cartão | `--ds-color-card-bg` | `#FFFFFF` | `#18181B` |
| Texto | `--ds-color-text` | `#18181B` | `#FAFAFA` |
| Texto de apoio | `--ds-color-text-secondary` | `#63636C` | `#A1A1AA` |
| Borda | `--ds-color-border` | `#E4E4E7` | `#27272A` |
| Trilho de barra | `--ds-color-track` | `#ECECF0` | `#2E2E33` |
| Realce e campo | `--ds-color-hover` | `#F4F4F5` | `#242428` |
| Roxo de texto e ícone | `--ds-color-primary` | `#6D28D9` | `#A78BFA` |
| Roxo suave | `--ds-color-primary-soft` | `#EDE9FE` | `#2A2140` |
| Botão principal | `--ds-color-button-primary` | `#7C3AED` | `#7C3AED` |
| Destaque da tela | `--ds-color-hero` | `#5B21B6` | `#3B1A86` |
| Verde | `--ds-color-success` | `#047857` | `#34D399` |
| Âmbar | `--ds-color-warning` | `#B45309` | `#FBBF24` |
| Perigo | `--ds-color-danger` | `#C92A2A` | `#F87171` |

### Cores de módulo

`--ds-mod-<cor>` para ícone e texto; `--ds-mod-<cor>-solid` para fundo cheio com texto branco (igual nos dois temas).

| Cor | ☀️ Light | 🌙 Dark |
|---|---|---|
| roxo | `#7C3AED` | `#A78BFA` |
| laranja | `#C2410C` | `#FB923C` |
| verde | `#047857` | `#34D399` |
| azul | `#1D4ED8` | `#60A5FA` |
| rosa | `#BE185D` | `#F472B6` |
| ciano | `#0E7490` | `#22D3EE` |
| ambar | `#B45309` | `#FBBF24` |
| indigo | `#4338CA` | `#A5B4FC` |
| vermelho | `#B91C1C` | `#F87171` |
| cinza | `#52525B` | `#A1A1AA` |

### Letra, cantos e movimento

- **Letra:** Funnel Display em títulos e números grandes, Funnel Sans no resto. Tamanhos: 13, 14, 15, 16, 18, 21, 26, 34, 46 e 58
- **Cantos:** 12, 16, 22 e 28
- **Movimento:** 200, 320 e 420 ms, com `--ds-ease-out` (aparece e assenta) e `--ds-ease-move` (anda de um lugar para outro)

As tabelas abaixo são do visual antigo e vão sendo trocadas a cada tela redesenhada.

---|---|---|---|
| primary | `#7C3AED` | `#A78BFA` | Cor principal, botões, links, destaques |
| primary-light | `#A78BFA` | `#C4B5FD` | Hover, estados secundários |
| primary-dark | `#5B21B6` | `#7C3AED` | Texto sobre fundo, ênfase |
| background | `#FAFAFA` | `#09090B` | Fundo geral da aplicação |
| surface | `#F4F4F5` | `#18181B` | Fundo de cards e containers |
| text-primary | `#18181B` | `#FAFAFA` | Texto principal |
| text-secondary | `#71717A` | `#A1A1AA` | Texto secundário, labels, placeholders |
| border | `#E4E4E7` | `#27272A` | Bordas de cards, inputs, divisores |
| success | `#10B981` | `#34D399` | Receitas, metas concluídas, positivo |
| danger | `#EF4444` | `#F87171` | Despesas, alertas críticos, erros |
| warning | `#F59E0B` | `#FBBF24` | Alertas, streaks, atenção |
| info | `#3B82F6` | `#60A5FA` | Informações, dicas, links secundários |

---

## 📝 Inputs e Formulários

| Elemento | ☀️ Light | 🌙 Dark |
|---|---|---|
| Input background | `#FFFFFF` | `#27272A` |
| Input border | `#E4E4E7` | `#27272A` |
| Input border focus | `#7C3AED` | `#7C3AED` |
| Input placeholder | `#A1A1AA` | `#71717A` |
| Input text | `#18181B` | `#FAFAFA` |
| Input disabled bg | `#F4F4F5` | `#18181B` |
| Input hover bg | `#F4F4F5` | `#27272A` |

---

## 💳 Cards de Recurso

### ☀️ Modo Claro

| Card | Background | Border | Ícone/Accent | Texto Valor |
|---|---|---|---|---|
| 💵 Salário | `#F5F3FF` | `#DDD6FE` | `#7C3AED` | `#5B21B6` |
| 🍎 VA | `#ECFDF5` | `#A7F3D0` | `#059669` | `#047857` |
| 🍽️ VR | `#FFF7ED` | `#FED7AA` | `#EA580C` | `#C2410C` |
| 🚌 VT | `#EFF6FF` | `#BFDBFE` | `#2563EB` | `#1D4ED8` |

### 🌙 Modo Escuro

| Card | Background | Border | Ícone/Accent | Texto Valor |
|---|---|---|---|---|
| 💵 Salário | `#1E1B4B` | `#3730A3` | `#A78BFA` | `#C4B5FD` |
| 🍎 VA | `#022C22` | `#065F46` | `#34D399` | `#6EE7B7` |
| 🍽️ VR | `#431407` | `#9A3412` | `#FB923C` | `#FDBA74` |
| 🚌 VT | `#172554` | `#1E40AF` | `#60A5FA` | `#93C5FD` |

---

## 📊 Cores para Gráficos

| Ordem | Nome | ☀️ Light | 🌙 Dark |
|---|---|---|---|
| 1 | Roxo | `#7C3AED` | `#A78BFA` |
| 2 | Ciano | `#06B6D4` | `#22D3EE` |
| 3 | Rosa | `#EC4899` | `#F472B6` |
| 4 | Âmbar | `#F59E0B` | `#FBBF24` |
| 5 | Verde | `#10B981` | `#34D399` |
| 6 | Azul | `#3B82F6` | `#60A5FA` |
| 7 | Laranja | `#F97316` | `#FB923C` |
| 8 | Teal | `#14B8A6` | `#2DD4BF` |

---

## 💚 Score de Saúde Financeira

| Faixa | Label | ☀️ Light | 🌙 Dark |
|---|---|---|---|
| 0-30 | Crítico | `#EF4444` | `#F87171` |
| 31-50 | Alerta | `#F59E0B` | `#FBBF24` |
| 51-70 | Regular | `#3B82F6` | `#60A5FA` |
| 71-90 | Bom | `#10B981` | `#34D399` |
| 91-100 | Excelente | `#7C3AED` | `#A78BFA` |

---

## 🏷️ Badges/Tags por Modo

| Modo | ☀️ Light (bg / texto) | 🌙 Dark (bg / texto) |
|---|---|---|
| Estagiário | `#F5F3FF` / `#7C3AED` | `#7C3AED/15` / `#A78BFA` |
| CLT | `#EFF6FF` / `#2563EB` | `#3B82F6/15` / `#60A5FA` |
| PJ/Freelancer | `#ECFEFF` / `#0891B2` | `#06B6D4/15` / `#22D3EE` |
| Pessoa Física | `#F4F4F5` / `#71717A` | `#71717A/15` / `#A1A1AA` |

---

## 🔔 Notificações por Tipo

| Tipo | Cor Accent (ambos os modos) |
|---|---|
| Receita registrada | `#10B981` / `#34D399` |
| Despesa registrada | `#EF4444` / `#F87171` |
| Meta atingida | `#7C3AED` / `#A78BFA` |
| Alerta orçamento (80%) | `#F59E0B` / `#FBBF24` |
| Orçamento estourado | `#EF4444` / `#F87171` |
| Lembrete/vencimento | `#3B82F6` / `#60A5FA` |
| Streak/gamificação | `#F59E0B` / `#FBBF24` |
| Conquista | `#7C3AED` / `#A78BFA` |
| Grupo (atividade) | `#06B6D4` / `#22D3EE` |
| Dívida/cobrança | `#F97316` / `#FB923C` |
| Insight IA | `#8B5CF6` / `#C4B5FD` |
| Ação concluída | `#10B981` / `#34D399` |
| Erro | `#EF4444` / `#F87171` |

---

## 🧩 Componentes — Referência Rápida

| Componente | ☀️ Light | 🌙 Dark |
|---|---|---|
| Sidebar bg | `#FFFFFF` | `#09090B` |
| Sidebar item ativo bg | `#7C3AED/10` | `#7C3AED` |
| Sidebar item ativo texto | `#7C3AED` | `#FFFFFF` |
| Sidebar item inativo texto | `#71717A` | `#A1A1AA` |
| Sidebar hover | `#F4F4F5` | `#18181B` |
| Header bg | `#FFFFFF` | `#09090B` |
| Header border-bottom | `#E4E4E7` | `#27272A` |
| Modal overlay | `#000000/40%` | `#000000/60%` |
| Modal card bg | `#FFFFFF` | `#18181B` |
| Toast bg | `#FFFFFF` | `#09090B` |
| Tooltip bg | `#18181B` | `#FAFAFA` |
| Tooltip texto | `#FAFAFA` | `#09090B` |
| Dropdown bg | `#FFFFFF` | `#18181B` |
| Dropdown hover | `#F4F4F5` | `#27272A` |
| Skeleton base | `#E4E4E7` | `#27272A` |
| Skeleton shimmer | `#F4F4F5` | `#3F3F46` |
| Toggle OFF track | `#E4E4E7` | `#27272A` |
| Toggle ON track | `#7C3AED` | `#7C3AED` |
| Toggle thumb | `#FFFFFF` | `#FAFAFA` |
| Checkbox border | `#A1A1AA` | `#71717A` |
| Checkbox checked | `#7C3AED` | `#7C3AED` |
| Progress track | `#E4E4E7` | `#27272A` |
| Card shadow | `0 1px 3px rgba(0,0,0,0.1)` | `none` |

---

## 🎯 Resumo — As 12 cores que você mais vai usar

### ☀️ Modo Claro
```
Background:    #FAFAFA
Surface:       #F4F4F5
Input:         #FFFFFF
Border:        #E4E4E7
Text:          #18181B
Text2:         #71717A
Primary:       #7C3AED
Success:       #10B981
Danger:        #EF4444
Warning:       #F59E0B
Info:          #3B82F6
Hover:         #F4F4F5
```

### 🌙 Modo Escuro
```
Background:    #09090B
Surface:       #18181B
Input:         #27272A
Border:        #27272A
Text:          #FAFAFA
Text2:         #A1A1AA
Primary:       #A78BFA
Success:       #34D399
Danger:        #F87171
Warning:       #FBBF24
Info:          #60A5FA
Hover:         #27272A
`

Pronto! 💜🚀
