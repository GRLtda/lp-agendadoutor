# Blog na landing page

O blog pertence à LP `lp-agendadoutor`, no mesmo domínio e nas rotas `/blog`
e `/blog/:slug`. Não é uma página do aplicativo `agenda-doutor`.

`BlogView.vue` usa diretamente os componentes reais `AppHeader`, `AppFooter`
e `AppButton`. A logo é o mesmo SVG importado pelo header da home. O blog é
sempre claro, inclusive quando o sistema operacional prefere tema escuro.
`HomeBlog.vue` adiciona uma seção de artigos à home, com link e até três
publicações reais. Header e footer compartilhados também oferecem acesso ao blog.

## Layout e leitura do artigo

- **Uma linha só à esquerda.** Caminho, título, capa, texto, fontes, tags, autoria, compartilhamento,
  relacionados e chamada final começam na mesma linha da logo. O texto tem até 720px, e o sumário fica
  na ponta direita. Não centralize um bloco sozinho (`margin: auto`): foi isso que desalinhou a página.
- **Sumário** (`src/blog/activeHeading.js`): acompanha a rolagem e destaca o trecho em leitura. Até
  1000px, vira um quadro antes do texto.
- **Barra de progresso** no topo, só com CSS. Não aparece em navegador sem suporte nem para quem pede
  menos movimento.
- **Fontes e referências** são uma lista numerada, com o site de origem abaixo de cada título.
- **Compartilhar:** os três botões têm ícone. O resultado da cópia aparece abaixo deles.
- **Negrito e itálico** são devolvidos em `blog.css`, porque `normalize.css` os remove do site.
- A versão impressa sai sem menu, sumário e chamadas.

## Acessibilidade

- Link "Pular para o conteúdo", foco visível em links e busca, e regiões com nome.
- Um `h1` por página. `BlogCard` recebe `heading="h3"` dentro de uma seção que já tem `h2`.
- "Ler artigo" leva o título no nome lido pelo leitor de tela.
- `accessibleHtml` (`src/blog/data.js`) ajusta o HTML da API: a caixa de checklist vira desenho e a
  tabela rola em uma área focável.
- O `BlogPosting` declara os recursos de acessibilidade do artigo (`accessibilityFeature` e afins).

## Ícone da aba

O blog monta o próprio `<head>` em `src/blog/entry-server.js` e usa `/logo_brand.svg`, como o restante
do site e o aplicativo. Os PNGs `favicon-*` são a reserva, gerados desse SVG com fundo transparente.

## Renderização e SEO

O conteúdo vem de `/v2/blog/posts` e `/v2/blog/posts/:slug` (publicar a API com a v2 antes desta landing). A API fornece
Markdown renderizado com sanitização, autoria, fontes, imagens e metadados.
Não existe outro header/footer em um template HTML da API.

Quando a CDN não tem cópia válida, `api/blog.js` consulta a API e renderiza a própria
aplicação Vue da LP, por `src/blog/entry-server.js`. O documento inicial já
contém o artigo, os componentes compartilhados e os metadados. O cliente usa
o estado inicial e o mesmo bundle da LP para menu, navegação e interação.

Canonical, description, Open Graph, Twitter Card, BlogPosting e BreadcrumbList
são definidos em `src/blog/data.js`, sobre a infraestrutura Unhead existente.
Buscas/filtros são noindex; artigo inexistente e paginação fora da faixa dão
404 real. Falhas de serviço dão 503 com `Retry-After` e nunca são guardadas.
Só o CSS da entrada e do blog entra na página (`blogStyles` em
`src/blog/entry-server.js`). O artigo é descrito só pelo `BlogPosting`: o
`WebPage` genérico de `src/App.vue` não sai nas rotas do blog. Autor cujo nome
começa com "Equipe", "Time" ou "Redação" é publicado como `Organization`.

## Cache

`api/blog.js` define `Vercel-CDN-Cache-Control`, lido só pela Vercel. O
navegador sempre revalida as páginas.

| Resposta | Tempo na CDN | Se a API falhar |
| --- | --- | --- |
| Lista, artigo, sitemap e RSS | 5 minutos, renovação em segundo plano | última cópia por até 1 dia |
| Imagens | 1 dia | última cópia por até 7 dias |
| 404 | 1 minuto | sem cópia antiga |
| Busca (`q`), 503 e HEAD | não guarda | não se aplica |

- Uma publicação, edição ou retirada aparece em cerca de 5 minutos. Após o
  prazo, a primeira visita ainda pode receber a cópia anterior enquanto a nova é
  gerada; em página sem visitas, essa cópia pode ter até 1 dia.
- Um novo deploy da LP começa com a CDN vazia: a proteção só vale para páginas já
  visitadas depois dele.
- Para conferir após publicar: `x-vercel-cache` deve ser `MISS` na primeira
  visita e `HIT` na seguinte.
- Referência: [Cache-Control na Vercel](https://vercel.com/docs/caching/cache-control-headers).

Os rewrites `/blog` e `/blog/*` foram adicionados ao `vercel.json` existente.
RSS, sitemap e imagens são encaminhados à API por esse mesmo gateway. As regras
anteriores de domínio, login, cadastro, eventos e páginas legais permanecem.
O robots existente foi preservado, com a descoberta do sitemap do blog.

## Configuração

- Na hospedagem da LP, o servidor usa a origem de `VITE_API_URL`, assim como
  o restante da LP. `BLOG_API_ORIGIN` é um override opcional para a função,
  com protocolo e sem `/v1` ou `/admin`.
- No cliente da LP: `VITE_API_URL`, configuração existente usada para
  carregar o feed da seção da home e para navegação local do blog.
  `VITE_API_BASE_URL` é aceito como alias para instalações anteriores.
- Na API: `BLOG_PUBLIC_ORIGIN=https://www.agendadoutor.com`, para URLs estáveis
  de imagens, RSS e sitemap no domínio público.
- A API inicializa os índices pelo `autoIndex` existente. Para conferência
  aditiva com o mesmo banco/TLS: `npm.cmd run blog:create-indexes` na API.

`npm.cmd run build` preserva o pré-render das oito rotas estáticas e cria
também `dist/server/entry-server.js` e o manifesto de assets. A função Vercel
inclui esses arquivos no empacotamento. Credenciais AWS continuam apenas na API.
A publicação usa os deploys automáticos das branches principais já configurados.

## Demonstrações do WhatsApp

As mensagens da abertura, funcionalidades, benefícios e evento usam
`WhatsAppConfirmAction`, composto pelo `AppButton` existente. O botão
"Confirmar consulta" substitui "Responda 1", incluindo as respostas ilustradas.
Pode ser acionado por clique ou teclado; o estado é apenas local à demonstração
e não envia mensagens nem altera consultas. As ilustrações continuam responsivas.

## Painel e testes

`npm run build` e depois `npm run test:blog` cobrem renderização, SEO, cache e
falhas da API, sem acessar serviços externos. Os eventos de leitura estão em
[analytics.md](analytics.md#blog) e são testados por `npm run test:analytics`.

A publicação fica em `crm-clinic-admin`, opção **Blog** no menu Gestão, com
sessão, guarda de rotas, sidebar, topbar e componentes do painel existente.
Não há outro login editorial nem painel separado na aplicação do cliente.

O teste `npm.cmd run test:blog:browser` da API sobe a LP compilada, o painel e
MongoDB temporário, com S3 em memória e dados fictícios. Ele compara a logo e
os links do footer da home com os do blog, testa SEO sem JavaScript, menu
móvel, larguras 320–1440, preferência escura mantendo o visual claro, login do
painel existente, rascunho, upload, prévia, publicação e edição concorrente.
As evidências ficam em `artifacts/blog`. Fontes e serviços externos são
bloqueados no teste; o bucket real e o ambiente de hospedagem não são acessados.
