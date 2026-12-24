# Métricas: Microsoft Clarity e Google Analytics 4

A configuração básica está no [README](../README.md#configuracao). Todo o rastreamento passa por `src/services/behaviorAnalytics.js`.

## Quando liga

- Não inicializa quando `import.meta.env.DEV` é verdadeiro ou `MODE` é dev, development ou test: sem script, fila ou listeners.
- Nos demais ambientes, exige pelo menos um ID e respeita os filtros de domínio e de robôs.

| Variável | Uso |
| --- | --- |
| `VITE_CLARITY_PROJECT_ID` | Projeto do Clarity. Vazio desliga o Clarity. |
| `VITE_GA_MEASUREMENT_ID` | ID de medição do GA4 (`G-...`). Vazio desliga o GA4. Aponta para a propriedade **Agenda Doutor - Site**. |
| `VITE_ANALYTICS_ALLOWED_HOSTS` | Domínios permitidos. Precisa conter `www.agendadoutor.com`. |
| `VITE_ANALYTICS_ALLOW_BOTS` | `false` ignora robôs e navegadores automatizados. |

## Propriedade no Google Analytics

Conta **Agenda Doutor**, propriedade **Agenda Doutor - Site**, fluxo `https://www.agendadoutor.com`, fuso de São Paulo e moeda em real. A propriedade `fcm-agenda-doutor`, na mesma conta, é do Firebase do aplicativo e não recebe dados do site.

A **Métrica otimizada** do fluxo fica **desligada**: ela coletaria o texto pesquisado (`q`) e contaria de novo as mudanças de página, que o site já envia.

Configurações feitas no painel (não ficam no código):

- **Retenção:** 14 meses para eventos e usuários.
- **Search Console:** vinculado a `agendadoutor.com`.
- **Evento principal:** `blog_cta_click`, uma vez por sessão e sem valor em dinheiro.
- **Dimensões personalizadas** (escopo de evento), usadas nos relatórios:

| Nome no painel | Parâmetro |
| --- | --- |
| Artigo | `post_title` |
| Categoria do artigo | `post_category` |
| Autor do artigo | `post_author` |
| Origem da visita | `traffic_channel` |
| Item clicado | `link_label` |
| Rolagem do artigo | `percent_scrolled` |

Renomear um evento ou parâmetro no código exige o mesmo ajuste no painel, e parâmetro novo só aparece nos relatórios depois de cadastrado como dimensão.

## Eventos do blog

Enviados por `src/blog/engagement.js` ao GA4 (com parâmetros) e ao Clarity (só o nome).

| Evento | Quando |
| --- | --- |
| `blog_list_view`, `blog_post_view` | Lista ou artigo aberto |
| `blog_scroll_depth` | 25, 50, 75 e 100% do artigo |
| `blog_time_on_page` | 15, 30, 60, 120 e 180 s com a aba visível |
| `blog_read_complete` | 90% do artigo e ao menos 30% do tempo estimado |
| `blog_exit` | Aba escondida ou fechada após 3 s |
| `blog_search` | Busca enviada (só o tamanho do texto) |
| `blog_cta_click`, `blog_share`, `blog_card_click`, `blog_related_click`, `blog_source_click` e outros | Cliques em elementos com `data-blog-event` |

A origem da visita vai em `traffic_channel`: `campaign`, `organic_search`, `ai_assistant`, `social`, `referral`, `direct` ou `internal`.

## Privacidade

- O texto pesquisado no blog (`q`) nunca é enviado: sai do endereço no GA4, o Clarity não abre em páginas de busca e a API do blog responde nelas com `Referrer-Policy: strict-origin`.
- Eventos não levam dados pessoais. O GA4 é configurado sem sinais nem personalização de anúncios.
- Mudar só a âncora (sumário) não conta nova visualização.
- O Clarity grava sessões. A Política de Privacidade cita cookies de análise, sem nomear as ferramentas.

## Validação

`npm run test:blog` cobre os filtros, a origem e a privacidade. Em `npm run dev`, confira a ausência de requisições a `clarity.ms` e `googletagmanager.com`; em produção, com domínio permitido e navegador comum, confira o carregamento e os eventos.

Identificadores de clique da home (`data-track-click`): ver [home.md](home.md#ctas-e-analytics).
