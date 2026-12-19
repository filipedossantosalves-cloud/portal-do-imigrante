# Portal do Imigrante

<img src="assets/logo.png" alt="Portal do Imigrante" width="120">

**[Acessar o Portal](https://filipedossantosalves-cloud.github.io/portal-do-imigrante/)** · [Conhecer a proposta e o plano de expansão](PROPOSTA.md) · [Consultar o guia de direitos e documentos](https://filipedossantosalves-cloud.github.io/portal-do-imigrante/guia/)

Onde levar uma criança para atendimento? Como pedir uma vaga na escola? Qual posto atende quem precisa regularizar documentos? O Portal ajuda migrantes, refugiados e equipes de acolhimento a procurar serviços no Brasil por cidade e necessidade.

Projeto independente criado por **Filipe dos Santos Alves** para a **OpenAI Build Week 2026**. A primeira versão combina uma busca em português, inglês e espanhol com um painel de revisão de fontes, o Research Desk. O Portal não representa o governo e não presta atendimento de emergência.

## Até onde vai a cobertura

Em 19/12/2026, a base pública reunia **1.039 registros**, dos quais **557 tinham fonte oficial registrada**. As fichas representam referências de serviço. A contagem não mede pessoas atendidas, vagas ou unidades abertas neste momento.

| Indicador | Total |
| --- | ---: |
| Registros modulares antes da consolidação | 1.050 |
| Registros antigos substituídos na consolidação | 11 |
| Fichas vinculadas a uma UF | 1.011 |
| Fichas históricas sem UF | 28 |
| UFs com revisão territorial inicial | 27 de 27 |

A [revisão territorial inicial](https://filipedossantosalves-cloud.github.io/portal-do-imigrante/data/#territorios) identificou uma referência de atenção básica em cada um de 156 municípios e seis regiões administrativas do DF. A cobertura por cidade é parcial. Uma ficha confirmada por si só não conclui a revisão estadual. Nas 482 referências sem fonte oficial registrada, o portal omite telefone, endereço, mapa e horário operacional. Confira a fonte antes de sair. [Ver dados e metodologia](https://filipedossantosalves-cloud.github.io/portal-do-imigrante/data/).

## Como colaborar

- **Corrigir uma ficha.** Abra uma [issue](https://github.com/filipedossantosalves-cloud/portal-do-imigrante/issues) com município, unidade, informação divergente, URL pública da instituição e data da consulta. Não inclua documentos, dados pessoais ou endereços protegidos.
- **Melhorar o código.** Envie um pull request pequeno, com instruções para reproduzir o problema e resultados de testes em celular e computador. Traduções, acessibilidade e funcionamento em conexões limitadas são prioridades.
- **Propor um piloto ou patrocínio.** Consulte a [proposta](PROPOSTA.md) e apresente a ideia institucional em uma issue, sem contato pessoal. O piloto no Recife depende de autorizações locais.
- **Relatar uma vulnerabilidade.** Siga [SECURITY.md](SECURITY.md). Evite publicar detalhes sensíveis.

## Executar localmente

O site é estático e usa HTML, CSS e JavaScript. Os scripts utilizam Node.js, sem instalação de dependências. Na raiz do repositório, execute `node scripts/serve-static.js` e abra [127.0.0.1:4173](http://127.0.0.1:4173/). Mantenha a estrutura de pastas ao testar. O arquivo HTML isolado depende dos estilos, imagens, scripts e dados relativos.

| Caminho | Função |
| --- | --- |
| `index.html`, `app.js`, `styles.css`, `steps.css` | Busca, filtros, seis passos, idiomas e favoritos |
| `sw.js` | Cache local do site |
| `guia/` | Orientações nacionais e documentos, separados das fichas locais |
| `data/index.html` | Indicadores e metodologia |
| `research-desk/index.html` | Revisão por UF e município, inclusive referências do guia |
| `data/estados/<estado>/<cidade>/servicos.json` | Fonte modular das fichas publicadas |
| `data/services.json`, `data/services.js`, `research-desk/data.js` | Arquivos gerados pelos scripts |

## Revisar e consolidar dados

1. Use `node scripts/create-research-packet.js "<estado>" "<cidade>"` para preparar uma pesquisa local. Mantenha `fontes-encontradas.json`, `servicos.rascunho.json` e `relatorio-validacao.md` fora do Git.
2. Confira a fonte oficial, a unidade, o público, o endereço, os contatos, o horário e o acesso. Registre nome da instituição, URL HTTPS e data válida. Google Maps auxilia na localização, mas uma busca não comprova a entrada. Diferencie encaminhamento de posto local e triagem de vaga disponível.
3. Revise manualmente os registros, preservando IDs e conferindo duplicações. Use `node scripts/promote-city-drafts.js "<estado>" "<cidade>"` apenas com rascunhos revisados. Recalcule cada estado afetado com `node scripts/update-state-summary.js "<estado>"`.
4. Confira a data de consolidação em `PORTAL_CONSOLIDATED_DATE` no formato AAAA-MM-DD. Gere os arquivos e examine o diff antes de publicar.

```sh
node --check app.js
node --check sw.js
node --check research-desk/app.js
node --check scripts/consolidate-state-city-data.js
node scripts/consolidate-state-city-data.js
node scripts/build-research-desk-data.js
node scripts/clean-promoted-drafts.js
node scripts/audit-project.js
```

A limpeza apenas simula as alterações por padrão. Use `--write` somente depois de conferir as correspondências exatas. Teste também a busca, o guia, o painel e o cache no subcaminho do GitHub Pages. Veja [GITHUB_PAGES.md](GITHUB_PAGES.md).

## Privacidade e segurança

A consulta dispensa cadastro e envio de documentos. Preferências, favoritos e progresso dos seis passos ficam no navegador do dispositivo. O site não possui banco de usuários, formulário de dados pessoais ou sistema próprio de análise de visitantes. Sites externos têm políticas próprias.

HTML, CSS, JavaScript e JSON distribuídos são públicos. Nunca inclua credenciais, planilhas privadas ou notas de pesquisa. O projeto aplica uma política de segurança de conteúdo, valida URLs externas, isola o cache e executa a auditoria no GitHub Actions. O desenvolvimento e a organização da pesquisa tiveram apoio do Codex, com GPT-5.6 e revisão humana.

## Licença e autoria

Copyright (c) 2026 Filipe dos Santos Alves. O **código original** é distribuído sob a [licença MIT](LICENSE).

A MIT não abrange a base pública, as demais compilações de dados, planilhas, materiais privados, identidade visual, marca, logotipos, textos editoriais ou obras de terceiros. Os direitos aplicáveis ficam reservados aos respectivos titulares. Os fatos públicos permanecem disponíveis segundo as regras das fontes originais. Leia o [escopo e as atribuições](NOTICE.md).
