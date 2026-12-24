# Página de novidades

`/atualizacao` mostra o histórico do que mudou no sistema. É também a página que abre quando a pessoa clica na versão,
no menu do sistema. Código: `src/views/ChangelogView.vue`, `src/services/novidades.js` e `src/components/novidades/icones.js`.

## De onde vem o conteúdo

Da API, em `GET /v2/novidades` (`VITE_API_URL`), lido no navegador do visitante. **Novidade nova não exige publicar o site.**
Como escrever, versão e formato: [Novidades do produto](../../api-clinic/docs/NOVIDADES.md).

- O HTML de cada item já vem limpo da API. Não monte HTML a partir do `markdown` aqui.
- O ícone vem do nome da área, em `icones.js`. Área nova sem ícone usa o padrão; para dar um ícone, adicione uma linha.
- Tipo desconhecido é ignorado.

## Comportamento

- Mostra 5 versões e até 6 itens em cada uma. "Ver mais antigas" abre as já recebidas e depois busca a página seguinte.
- Tipo, área e busca (sem diferenciar acentos) filtram o que já foi recebido. Se a API tiver mais versões, as
  quantidades levam `+` e o botão vira "Buscar nas mais antigas".
- `/atualizacao#v1-10-0` leva direto à versão, se ela estiver entre as 10 mais recentes.
- Tem estados de carregando, falha com "Tentar de novo", filtro sem resultado e lista vazia.
- Cabeçalho (`AppHeader`), rodapé (`AppFooter`) e fundo são os da home; o fundo repete a grade e o brilho (mais leve) do `HomeHero`.
  Só o miolo é próprio desta página.

## Limitações

O HTML gerado no build traz título, descrição e a abertura, mas não a lista: ela só aparece com JavaScript.

## Como testar

Suba a API com as variáveis de teste (veja `api-clinic/docs/TESTES.md`) e rode `npm run dev`. Confira no computador e no
celular: filtros, busca, "Ver mais", link com `#v1-10-0` e, com a API desligada, a mensagem de falha. Rode `npm run build`.
