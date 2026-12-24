# Métricas: Microsoft Clarity e Google Analytics 4

A configuração básica está no [README](../README.md#configuracao). Todo o rastreamento passa por `src/services/behaviorAnalytics.js`, e os nomes permitidos ficam em `src/services/analyticsEvents.js`.

> **Regra:** use os eventos e parâmetros que já existem. Só o dono da conta (Guilherme) tem acesso ao painel, e um nome novo não vira conversão nem aparece como dimensão nos relatórios sem ele.

## Quando liga

- Não inicializa quando `import.meta.env.DEV` é verdadeiro ou `MODE` é dev, development ou test: nenhum script é carregado e nada é enviado. Em `npm run dev`, os eventos aparecem no console com `[métricas]` (nível "Detalhado"), para conferir a marcação.
- Nos demais ambientes, exige pelo menos um ID e respeita os filtros de domínio e de robôs.

| Variável | Uso |
| --- | --- |
| `VITE_CLARITY_PROJECT_ID` | Projeto do Clarity. Vazio desliga o Clarity. |
| `VITE_GA_MEASUREMENT_ID` | ID de medição do GA4 (`G-...`). Vazio desliga o GA4. Aponta para a propriedade **Agenda Doutor - Site**. |
| `VITE_ANALYTICS_ALLOWED_HOSTS` | Domínios permitidos. Precisa conter `www.agendadoutor.com`. |
| `VITE_ANALYTICS_ALLOW_BOTS` | `false` ignora robôs e navegadores automatizados. |

## Como medir algo novo (sem mexer no painel)

| O que você criou | O que fazer | O que passa a ser medido |
| --- | --- | --- |
| Página nova | Nada | `page_view` |
| Botão ou link | Nada: o destino define o evento | `cta_click`, `whatsapp_click`, `login_click` ou `nav_click` |
| Seção | `<section data-track-section="depoimentos">` | `section_view` e a origem dos cliques dela |
| Bloco fixo, menu ou rodapé | `data-track-section="nome"` no elemento que envolve os links | A origem dos cliques |
| Pergunta que abre e fecha | `data-track-event="faq_open"`, `:data-track-label="pergunta"` e `:aria-expanded` | `faq_open`, só ao abrir |
| Formulário | `trackEvent('form_sent', { link_label: 'nome_do_formulario' })` depois do sucesso | `form_sent` |

Exemplo completo:

```vue
<section data-track-section="depoimentos">
  <!-- Mede sozinho: cta_click, seção "depoimentos", item "Começar agora" -->
  <AppButton to="/register">Começar agora</AppButton>
</section>
```

- O item clicado (`link_label`) é, nesta ordem: `data-track-label`, `data-track-click` ou o texto do botão.
- `data-track-click` é opcional. Serve para dar um nome fixo ao botão, que não muda quando o texto muda, e para filtrar no Clarity (`click_<nome>`).
- Nomes de seção: minúsculas, sem acento, com `_`. Repita o nome quando a função for a mesma (`abertura`, `faq`, `fechamento`); a página já diferencia.
- Nome fora do catálogo não é enviado, aparece como erro no console em desenvolvimento e reprova `npm run test:analytics`.

## Eventos

**Evento principal** é o que o Google conta como conversão.

### Site inteiro

| Evento | Quando | Principal |
| --- | --- | --- |
| `page_view` | Página aberta (automático) | |
| `cta_click` | Clique em link para o cadastro (`/register`), em qualquer página | Sim |
| `whatsapp_click` | Clique em link com o número da equipe no WhatsApp ou para `/suporte` | Sim |
| `login_click` | Clique para entrar na conta (`/login`) | |
| `nav_click` | Qualquer outro link: menu, rodapé, blog, redes sociais | |
| `section_view` | Seção ficou ao menos 1 s no meio da tela, uma vez por página aberta | |
| `faq_open` | Pergunta frequente aberta | |
| `form_sent` | Formulário enviado com sucesso | |

`whatsapp_click` inclui quem já é cliente e procura suporte pelo rodapé. Para ver só interessados, filtre pela seção.

### Blog

Leitura medida por `src/blog/engagement.js`. O artigo aberto vai junto em **todos** os eventos da página, inclusive no `cta_click` do menu: é assim que se vê qual artigo traz interessados.

| Evento | Quando |
| --- | --- |
| `blog_list_view` | Lista aberta |
| `blog_post_view` | Artigo aberto |
| `blog_scroll_depth` | 25, 50, 75 e 100% do artigo |
| `blog_time_on_page` | 15, 30, 60, 120 e 180 s com a aba visível |
| `blog_read_complete` | 90% do artigo e ao menos 30% do tempo estimado |
| `blog_exit` | Aba escondida ou fechada após 3 s |
| `blog_search` | Busca enviada (só o tamanho do texto) |
| `blog_share` | Copiar link, WhatsApp ou LinkedIn |
| `blog_card_click` | Cartão de artigo, na lista ou na home |
| `blog_related_click` | Artigo em "Continue a leitura" |
| `blog_category_click` | Categoria |
| `blog_tag_click` | Tag |
| `blog_breadcrumb_click` | Caminho no topo do artigo |
| `blog_toc_click` | Sumário |
| `blog_source_click` | Fonte citada |
| `blog_author_click` | Página do autor |

## Parâmetros

### Aparecem nos relatórios

Já cadastrados no painel como dimensões personalizadas.

| Parâmetro | Nome no painel | Conteúdo |
| --- | --- | --- |
| `page_section` | Seção da página | Nome em `data-track-section` |
| `link_label` | Item clicado | Botão, pergunta ou formulário |
| `traffic_channel` | Origem da visita | `campaign`, `organic_search`, `ai_assistant`, `social`, `referral`, `direct` ou `internal` |
| `post_title` | Artigo | Título do artigo aberto |
| `post_category` | Categoria do artigo | |
| `post_author` | Autor do artigo | |
| `percent_scrolled` | Rolagem do artigo | 25, 50, 75 ou 100 |

### Enviados, mas fora dos relatórios

Para aparecerem, o dono da conta precisa cadastrá-los.

| Parâmetro | Conteúdo |
| --- | --- |
| `post_slug` | Endereço do artigo |
| `post_tags` | Até 5 tags |
| `published_date` | Data de publicação |
| `reading_minutes` | Tempo estimado de leitura |
| `engaged_seconds` | Segundos com a aba visível |
| `max_scroll_percent` | Maior rolagem ao sair |
| `read_complete` | Se leu até o fim |
| `target_slug` | Artigo de destino do clique |
| `link_domain` | Site de destino, quando é externo |
| `list_position` | Posição do cartão na lista |
| `page_number` | Página da lista |
| `total_posts` | Total de artigos na lista |
| `category_filter` | Categoria filtrada |
| `tag_filter` | Tag filtrada |
| `has_search` | Se há busca ativa |
| `has_filter` | Se há filtro ativo na busca |
| `query_length` | Tamanho do texto pesquisado |
| `sort` | Ordem da lista |
| `method` | Forma de compartilhar |

## Privacidade

- Nenhum evento leva nome, e-mail, telefone ou texto digitado. Parâmetro fora do catálogo é descartado antes do envio.
- O texto pesquisado no blog (`q`) nunca é enviado: sai do endereço no GA4, o Clarity não abre em páginas de busca e a API do blog responde nelas com `Referrer-Policy: strict-origin`.
- O questionário envia só que foi concluído, e seu conteúdo é mascarado nas gravações do Clarity (`data-clarity-mask`). Faça o mesmo em todo formulário novo.
- As opções do GA4 vão em um `set` **antes** do `js`. O script do Google se configura sozinho no `js` e ignora o `config` da página: na ordem antiga, ele enviava outra visualização com o endereço completo, inclusive o texto pesquisado. Não mude essa ordem.
- O GA4 é configurado sem sinais nem personalização de anúncios. Mudar só a âncora não conta nova visualização.
- O Clarity grava sessões. A Política de Privacidade cita cookies de análise, sem nomear as ferramentas.

## Painel do Google Analytics (só o dono da conta)

Conta **Agenda Doutor**, propriedade **Agenda Doutor - Site**, fluxo `https://www.agendadoutor.com`, fuso de São Paulo e moeda em real. A propriedade `fcm-agenda-doutor`, na mesma conta, é do Firebase do aplicativo e não recebe dados do site.

- **Eventos principais:** `cta_click` e `whatsapp_click`, uma vez por sessão e sem valor em dinheiro.
- **Dimensões personalizadas:** as da tabela [Aparecem nos relatórios](#aparecem-nos-relatórios), com escopo de evento.
- **Retenção:** 14 meses para eventos e usuários.
- **Search Console:** vinculado a `agendadoutor.com`.
- **Métrica otimizada:** **desligada**. Ela coletaria o texto pesquisado e contaria de novo as mudanças de página, que o site já envia.

### Evento novo (só com o dono da conta)

Só quando nenhum evento existente servir, e com o OK do Guilherme:

1. Ele confirma a necessidade e, se for o caso, cadastra o evento principal ou a dimensão no painel.
2. O nome entra em `src/services/analyticsEvents.js` e nas tabelas deste guia.
3. `npm run test:analytics` confere se código, catálogo e guia estão iguais.

Os dados não são retroativos: o painel precisa estar pronto antes da publicação. Não renomeie eventos ou parâmetros existentes, porque isso quebra o histórico.

## Validação

- `npm run test:analytics`: catálogo, seções, destinos dos links, origem e privacidade. Não precisa de build.
- `npm run dev`: clique e role a página com o console aberto. Não pode haver requisição a `clarity.ms` nem a `googletagmanager.com`.
- Em produção, com domínio permitido e navegador comum: **Tempo real** no Google Analytics. Na aba Rede, filtre por `collect`: cada página aberta gera **um** `en=page_view`. A duplicidade só aparece com o ID real, então confira depois de mexer na configuração.

A apresentação em `/apresentacao/pdn` é um aplicativo separado e não é medida.
