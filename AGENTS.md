# Instruções para agentes e devs da landing page

## Métricas: use os eventos que já existem (obrigatório)

Antes de criar ou alterar página, seção, botão, link ou formulário, leia
[docs/analytics.md](docs/analytics.md). Só o dono da conta (Guilherme) acessa o painel do Google
Analytics, então **a medição precisa funcionar sem ninguém mexer no painel**.

- **Nunca invente evento ou parâmetro.** Use os de
  [analyticsEvents.js](src/services/analyticsEvents.js). Nome fora do catálogo não é enviado e
  reprova o teste.
- **Link não precisa de marcação de evento.** O destino define: `/register` é `cta_click`, número de WhatsApp é
  `whatsapp_click`, `/login` é `login_click` e o resto é `nav_click`.
- **Toda `<section>` nova** recebe `data-track-section="nome_curto"` (minúsculas, sem acento). Isso já
  mede se ela foi vista e de onde partiu cada clique.
- **Pergunta que abre e fecha:** `data-track-event="faq_open"`, `data-track-label` com a pergunta e
  `aria-expanded`.
- **Formulário enviado com sucesso:** `trackEvent('form_sent', { link_label: 'nome_do_formulario' })`.
- **Nunca envie** nome, e-mail, telefone ou texto digitado pela pessoa. Não chame `gtag`,
  `dataLayer` nem `clarity` direto.
- **Nenhum evento existente serve?** Não crie outro: explique ao Guilherme o que falta medir. O passo a
  passo está em [Evento novo](docs/analytics.md#evento-novo-só-com-o-dono-da-conta).
- Rode `npm run test:analytics` e atualize `docs/analytics.md` na mesma entrega.

## Outros guias

- [Home](docs/home.md), [navegação](docs/navegacao.md), [evento](docs/evento.md)
- [Blog](docs/blog.md) e [SEO e IA](docs/seo-geo.md)
