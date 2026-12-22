## 🎯 Fluxo deste PR

Marque a etapa correspondente do fluxo oficial (`card → Sprint-X → dev → main`):

- [ ] **Card → Sprint** (`feat/*`, `fix/*`, `refactor/*`, `test/*` → `Sprint-X`)
- [ ] **Sprint → Lab DEV** (`Sprint-X` → `dev`)
- [ ] **Promoção DEV → Produção** (`dev` → `main`)
- [ ] **Manutenção / Governança** (`chore/*`, `docs/*`, `hotfix/*` → `dev` ou `main`)

---

## 🔗 Vínculos (Card / Issue / Requisitos)

- **Card Hyperion:** `PULSO-...` *(ou N/A em PR de promoção)*
- **Issue vinculada:** Closes #
- **Requisitos cobertos:** `RF-...` / `RNF-...`

---

## 📝 O que foi feito

- 

---

## 🧪 Como testar (Lab `dev` ou local)

1. 
2. 

---

## ✅ Checklist de Qualidade

- [ ] Título do PR segue Conventional Commits (`feat(escopo): resumo`, `fix(escopo): resumo`, `chore(release): ...`)
- [ ] `npm run lint` e `npm test` passando na API (`Codigo/Pulso/api`)
- [ ] `npm test` e `npm run build` passando no Web (`Codigo/Pulso/web`)
- [ ] Caso haja alteração no Prisma, migration criada e validada sem quebrar dados existentes
- [ ] Caso haja nova variável de ambiente, documentada no `.env.example` e mapeada para `DEV` e `PROD`
