import { EVENTS, EXTRA_PARAMS, REPORT_PARAMS, eventForLink } from './analyticsEvents'

const IS_DEVELOPMENT = import.meta.env.DEV || ['dev', 'development', 'test'].includes(import.meta.env.MODE)
const CLARITY_PROJECT_ID = (import.meta.env.VITE_CLARITY_PROJECT_ID || '').trim()
const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim()
const UTM_STORAGE_KEY = 'ad_attribution'
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
const TRACKED_CLICK_SELECTOR = '[data-track-event], a[href], [data-track-click]'
const SECTION_DWELL_MS = 1000
const TITLE_WAIT_MS = 1000
const KNOWN_EVENTS = new Set(EVENTS)
const KNOWN_PARAMS = new Set([...REPORT_PARAMS, ...EXTRA_PARAMS])
const ALLOWED_HOSTS = (import.meta.env.VITE_ANALYTICS_ALLOWED_HOSTS || '')
  .split(',')
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean)
const ALLOW_BOT_TRAFFIC = String(import.meta.env.VITE_ANALYTICS_ALLOW_BOTS || 'false').toLowerCase() === 'true'

let analyticsInitialized = false
let clickTrackingAttached = false
let lastTrackedLocation = ''
let pageContext = {}
let sectionObserver = null
let sectionTimers = new Map()
let sectionsSeen = new Set()
let sectionsPath = ''

function isBrowser() {
  return typeof window !== 'undefined' && typeof document !== 'undefined'
}

function sanitizeEventName(value) {
  const safeValue = (value || '')
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')

  return safeValue || 'unknown'
}

function isAllowedHost() {
  if (!ALLOWED_HOSTS.length) return true
  return ALLOWED_HOSTS.includes(window.location.hostname.toLowerCase())
}

function isLikelyBotTraffic() {
  if (ALLOW_BOT_TRAFFIC) return false

  const ua = (navigator.userAgent || '').toLowerCase()
  const botSignatures = [
    'bot',
    'crawler',
    'spider',
    'headlesschrome',
    'lighthouse',
    'google-inspectiontool',
    'bingpreview',
    'uptimerobot',
    'pingdom',
    'datadog',
    'newrelic',
    'curl/',
    'wget/',
    'python-requests',
    'postmanruntime',
    'vercel'
  ]

  const matchesUa = botSignatures.some((signature) => ua.includes(signature))
  const webdriverFlag = navigator.webdriver === true

  return matchesUa || webdriverFlag
}

function shouldSkipAnalytics() {
  if (!isAllowedHost()) return true
  if (isLikelyBotTraffic()) return true
  return false
}

function ensureClarityQueue() {
  if (typeof window.clarity === 'function') return

  window.clarity = function clarity() {
    ;(window.clarity.q = window.clarity.q || []).push(arguments)
  }
}

function sendClarityEvent(eventName) {
  if (IS_DEVELOPMENT || !isBrowser() || typeof window.clarity !== 'function') return
  window.clarity('event', sanitizeEventName(eventName))
}

function ensureGtag() {
  window.dataLayer = window.dataLayer || []
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments)
    }
  }
}

function classifyReferrer(referrer) {
  if (!referrer) return 'direct'
  let host = ''
  try {
    host = new URL(referrer).hostname.toLowerCase()
  } catch {
    return 'direct'
  }
  if (host.endsWith('agendadoutor.com') || host.endsWith('agendadoutor.com.br')) return 'internal'
  // IA antes da busca: gemini.google.com também casaria com "google.".
  if (/(chatgpt|openai|perplexity|claude|gemini|copilot|phind)/.test(host) || /(^|\.)you\.com$/.test(host)) return 'ai_assistant'
  if (/(google|bing|duckduckgo|yahoo|ecosia|brave)\./.test(host)) return 'organic_search'
  if (/(instagram|facebook|linkedin|twitter|youtube|tiktok|whatsapp)/.test(host) || /(^|\.)(t\.co|x\.com|wa\.me)$/.test(host)) return 'social'
  return 'referral'
}

// Guarda a origem (UTM / referrer) da primeira página da sessão, para atribuir
// o engajamento do blog à campanha ou canal correto.
function captureAttribution() {
  if (!isBrowser()) return {}
  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY)
    const params = new URLSearchParams(window.location.search)
    const hasUtm = UTM_KEYS.some((key) => params.get(key))
    if (stored && !hasUtm) return JSON.parse(stored)

    const attribution = { channel: hasUtm ? 'campaign' : classifyReferrer(document.referrer) }
    for (const key of UTM_KEYS) {
      const value = params.get(key)
      if (value) attribution[key] = value.slice(0, 100)
    }
    if (document.referrer && attribution.channel !== 'internal') {
      try {
        attribution.referrer_host = new URL(document.referrer).hostname
      } catch {
        /* referrer inválido */
      }
    }
    sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(attribution))
    return attribution
  } catch {
    return {}
  }
}

// Endereço enviado às ferramentas de análise: sem o texto pesquisado no blog
// (`q`), que pode conter dados sensíveis, e sem a âncora.
function publicLocation() {
  const url = new URL(window.location.href)
  url.searchParams.delete('q')
  url.hash = ''
  return url.href
}

function isSearchPage() {
  return new URLSearchParams(window.location.search).has('q')
}

function sendGaEvent(eventName, params = {}) {
  if (IS_DEVELOPMENT || !isBrowser() || !GA_MEASUREMENT_ID || typeof window.gtag !== 'function') return
  window.gtag('event', sanitizeEventName(eventName), params)
}

/**
 * Dados somados a todos os eventos da página atual (ex.: o artigo aberto), para
 * saber de onde veio um clique em "Começar agora", inclusive pelo menu.
 */
export function setPageContext(params = {}) {
  pageContext = params
}

function knownParams(eventName, params) {
  const known = {}
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    if (KNOWN_PARAMS.has(key)) known[key] = value
    else if (import.meta.env.DEV) console.error(`[métricas] Parâmetro "${key}" (${eventName}) fora do catálogo. Veja docs/analytics.md.`)
  }
  return known
}

/**
 * Envia um evento do catálogo ao GA4 (com parâmetros) e ao Clarity (só o nome).
 * Nome ou parâmetro fora de `analyticsEvents.js` não é enviado. Nunca passe dado
 * pessoal nem texto digitado pela pessoa. Em desenvolvimento só mostra no console.
 */
export function trackEvent(eventName, params = {}) {
  if (!KNOWN_EVENTS.has(eventName)) {
    if (import.meta.env.DEV) console.error(`[métricas] Evento "${eventName}" fora do catálogo. Veja docs/analytics.md.`)
    return
  }
  const known = knownParams(eventName, { ...pageContext, ...params })
  if (import.meta.env.DEV && isBrowser()) console.debug('[métricas]', eventName, known)
  if (!analyticsInitialized) return
  sendGaEvent(eventName, { ...known, traffic_channel: captureAttribution().channel })
  sendClarityEvent(eventName)
}

export function setClarityTags(tags = {}) {
  if (IS_DEVELOPMENT || !isBrowser() || typeof window.clarity !== 'function') return
  for (const [key, value] of Object.entries(tags)) {
    if (value) window.clarity('set', sanitizeEventName(key), String(value).slice(0, 100))
  }
}

function visibleText(element) {
  return (element.getAttribute('aria-label') || element.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100)
}

// Um só ouvinte mede todos os cliques: o evento vem de `data-track-event` ou,
// sem ele, do destino do link (cadastro, WhatsApp, login ou navegação).
function handleTrackedClick(event) {
  if (!(event.target instanceof Element)) return
  const element = event.target.closest(TRACKED_CLICK_SELECTOR)
  if (!element) return

  const { trackEvent: marked, trackLabel, trackClick, trackSlug, trackPosition } = element.dataset
  // Fechar uma pergunta ou menu já aberto não conta.
  if (marked && element.getAttribute('aria-expanded') === 'true') return

  const href = element.getAttribute('href')
  const page = window.location.href
  let domain
  try {
    const url = href ? new URL(href, page) : null
    if (url && url.origin !== window.location.origin) domain = url.hostname
  } catch {
    /* href inválido */
  }

  if (trackClick) sendClarityEvent(`click_${trackClick}`)
  trackEvent(marked || (href ? eventForLink(href, page) : 'nav_click'), {
    page_section: element.closest('[data-track-section]')?.dataset.trackSection,
    link_label: trackLabel || trackClick || visibleText(element),
    target_slug: trackSlug,
    list_position: trackPosition,
    link_domain: domain,
  })
}

function attachTrackedClickEvents() {
  if (!isBrowser() || clickTrackingAttached) return

  document.addEventListener('click', handleTrackedClick, { capture: true })
  clickTrackingAttached = true
}

/**
 * Mede quais seções foram vistas: `<section data-track-section="...">` que ficou
 * ao menos 1 segundo no meio da tela, uma vez por página aberta.
 */
export function observeSections() {
  if (!isBrowser() || typeof IntersectionObserver === 'undefined') return
  if (!analyticsInitialized && !import.meta.env.DEV) return

  sectionObserver?.disconnect()
  sectionTimers.forEach((timer) => clearTimeout(timer))
  sectionTimers = new Map()
  if (sectionsPath !== window.location.pathname) sectionsSeen = new Set()
  sectionsPath = window.location.pathname

  sectionObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const name = target.dataset.trackSection
      clearTimeout(sectionTimers.get(target))
      if (!isIntersecting || sectionsSeen.has(name)) continue
      sectionTimers.set(target, setTimeout(() => {
        if (sectionsSeen.has(name) || document.visibilityState !== 'visible') return
        sectionsSeen.add(name)
        trackEvent('section_view', { page_section: name })
      }, SECTION_DWELL_MS))
    }
  }, { rootMargin: '-45% 0px -45% 0px' })
  document.querySelectorAll('section[data-track-section]').forEach((section) => sectionObserver.observe(section))
}

export function initBehaviorAnalytics() {
  // Em desenvolvimento nada é carregado nem enviado: os cliques só vão ao console.
  if (import.meta.env.DEV) attachTrackedClickEvents()
  if (IS_DEVELOPMENT || !isBrowser() || analyticsInitialized || (!CLARITY_PROJECT_ID && !GA_MEASUREMENT_ID) || shouldSkipAnalytics()) return false

  const attribution = captureAttribution()

  // O Clarity grava o endereço completo da página; por isso não abre em buscas.
  if (CLARITY_PROJECT_ID && !isSearchPage()) {
    ensureClarityQueue()
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.clarity.ms/tag/${CLARITY_PROJECT_ID}`
    script.referrerPolicy = 'strict-origin-when-cross-origin'
    document.head.appendChild(script)
    setClarityTags({ traffic_channel: attribution.channel, utm_source: attribution.utm_source, utm_campaign: attribution.utm_campaign })
  }

  if (GA_MEASUREMENT_ID) {
    ensureGtag()
    const gaScript = document.createElement('script')
    gaScript.async = true
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`
    document.head.appendChild(gaScript)
    // Page views são enviados manualmente (SPA); sem sinais de anúncios.
    const settings = {
      send_page_view: false,
      page_location: publicLocation(),
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    }
    // O `set` precisa vir ANTES do `js`: no `js` o script do Google já se
    // configura sozinho e ignora o `config` abaixo. Sem isso ele envia outra
    // visualização, com o endereço completo (inclusive o texto pesquisado).
    window.gtag('set', settings)
    window.gtag('js', new Date())
    window.gtag('config', GA_MEASUREMENT_ID, settings)
  }

  attachTrackedClickEvents()
  analyticsInitialized = true

  return true
}

// Ao trocar de página, o título só muda depois da rota: espera até 1 s por ele.
function whenTitleIsReady(alreadyReady, send) {
  if (alreadyReady) return send()
  const previousTitle = document.title
  const startedAt = Date.now()
  const check = () => {
    if (document.title !== previousTitle || Date.now() - startedAt >= TITLE_WAIT_MS) send()
    else setTimeout(check, 50)
  }
  setTimeout(check, 50)
}

export function trackRouteView(routePath) {
  if (!routePath || !analyticsInitialized) return
  const location = publicLocation()
  // Clicar no sumário só muda a âncora: não é uma nova visualização.
  if (location === lastTrackedLocation) return
  const firstView = !lastTrackedLocation
  lastTrackedLocation = location
  const path = routePath.split(/[?#]/)[0]
  if (GA_MEASUREMENT_ID) window.gtag('set', { page_location: location })
  sendClarityEvent(`page_${path}`)
  whenTitleIsReady(firstView, () => sendGaEvent('page_view', {
    page_path: path,
    page_location: location,
    page_title: document.title,
    traffic_channel: captureAttribution().channel,
  }))
}
