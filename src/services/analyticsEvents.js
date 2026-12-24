// Catálogo único de eventos e parâmetros das métricas do site.
// O que cada um significa e como reaproveitar: docs/analytics.md.
//
// REGRA: use um evento e um parâmetro que já existem aqui. Só o dono da conta
// tem acesso ao painel do Google Analytics; um nome novo não vira conversão nem
// aparece como dimensão nos relatórios sem ele.
// `npm run test:analytics` falha se o código usar um nome fora do catálogo.

/** Eventos do site inteiro. */
const SITE_EVENTS = [
  'cta_click',
  'whatsapp_click',
  'login_click',
  'nav_click',
  'section_view',
  'faq_open',
  'form_sent',
]

/** Eventos que só fazem sentido no blog. */
const BLOG_EVENTS = [
  'blog_list_view',
  'blog_post_view',
  'blog_scroll_depth',
  'blog_time_on_page',
  'blog_read_complete',
  'blog_exit',
  'blog_search',
  'blog_share',
  'blog_card_click',
  'blog_related_click',
  'blog_category_click',
  'blog_tag_click',
  'blog_breadcrumb_click',
  'blog_toc_click',
  'blog_source_click',
  'blog_author_click',
]

export const EVENTS = [...SITE_EVENTS, ...BLOG_EVENTS]

/** Parâmetros cadastrados no painel: aparecem nos relatórios. */
export const REPORT_PARAMS = [
  'page_section',
  'link_label',
  'traffic_channel',
  'post_title',
  'post_category',
  'post_author',
  'percent_scrolled',
]

/** Parâmetros enviados, mas sem cadastro no painel (só exploração e exportação). */
export const EXTRA_PARAMS = [
  'post_slug',
  'post_tags',
  'published_date',
  'reading_minutes',
  'engaged_seconds',
  'max_scroll_percent',
  'read_complete',
  'target_slug',
  'link_domain',
  'list_position',
  'page_number',
  'total_posts',
  'category_filter',
  'tag_filter',
  'has_search',
  'has_filter',
  'query_length',
  'sort',
  'method',
]

const APP_HOST = /^app\.agendadoutor\.com(\.br)?$/
const WHATSAPP_HOST = /(^|\.)(wa\.me|whatsapp\.com)$/

/** Descobre o evento pelo destino do link, sem precisar marcar o botão. */
export function eventForLink(href, base) {
  let url
  try {
    url = new URL(href, base)
  } catch {
    return 'nav_click'
  }
  const ownSite = url.origin === new URL(base).origin || APP_HOST.test(url.hostname)
  if (ownSite && /^\/register\/?$/.test(url.pathname)) return 'cta_click'
  if (ownSite && /^\/login\/?$/.test(url.pathname)) return 'login_click'
  if (ownSite && /^\/suporte\/?$/.test(url.pathname)) return 'whatsapp_click'
  // wa.me sem número é "compartilhar", não contato com a equipe.
  if (WHATSAPP_HOST.test(url.hostname) && (/\d{8,}/.test(url.pathname) || url.searchParams.has('phone'))) return 'whatsapp_click'
  return 'nav_click'
}
