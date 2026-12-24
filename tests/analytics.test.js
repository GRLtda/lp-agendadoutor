import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { eventForLink } from "../src/services/analyticsEvents.js";

const entry = fileURLToPath(
  new URL("../src/services/behaviorAnalytics.js", import.meta.url),
);
let copy = 0;

globalThis.Element = class {};

/** Carrega o módulo como em produção, com um navegador mínimo. */
async function load(href, { referrer = "", hostname } = {}) {
  const env = {
    DEV: false,
    MODE: "production",
    VITE_CLARITY_PROJECT_ID: "clarity-teste",
    VITE_GA_MEASUREMENT_ID: "G-TESTE",
    VITE_ANALYTICS_ALLOWED_HOSTS: "www.agendadoutor.com",
  };
  const { outputFiles } = await build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: "esm",
    define: { "import.meta.env": JSON.stringify(env) },
  });
  const code = outputFiles[0].text;
  const scripts = [];
  const listeners = {};
  const storage = new Map();
  const location = new URL(href);
  if (hostname) location.hostname = hostname;
  globalThis.window = { location };
  globalThis.document = {
    referrer,
    title: "Teste",
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script.src) },
    visibilityState: "visible",
    addEventListener: (name, listener) => (listeners[name] = listener),
  };
  globalThis.sessionStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  };
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { userAgent: "Mozilla/5.0 Chrome/150", webdriver: false },
  });
  const module = await import(
    `data:text/javascript;base64,${Buffer.from(`${code}\n// ${++copy}`).toString("base64")}`
  );
  const started = module.initBehaviorAnalytics();
  const sent = () =>
    JSON.stringify([
      ...(window.dataLayer || []).map((item) => [...item]),
      ...(window.clarity?.q || []).map((item) => [...item]),
    ]);
  const views = () =>
    (window.dataLayer || []).filter((item) => item[1] === "page_view");
  const events = () =>
    (window.dataLayer || [])
      .filter((item) => item[0] === "event" && item[1] !== "page_view")
      .map((item) => [item[1], item[2]]);
  // Elemento mínimo: só o que o ouvinte de cliques consulta.
  const click = ({ section, text = "", dataset = {}, ...attributes }) => {
    const element = Object.assign(new Element(), {
      dataset,
      textContent: text,
      getAttribute: (name) => attributes[name] ?? null,
      closest: (selector) =>
        selector === "[data-track-section]"
          ? section && { dataset: { trackSection: section } }
          : element,
    });
    listeners.click({ target: element });
  };
  return { ...module, started, scripts, sent, views, events, click };
}

test("texto pesquisado no blog não chega às ferramentas de análise", async () => {
  const page = await load("https://www.agendadoutor.com/blog?q=segredo&category=HOF");
  page.trackRouteView("/blog?q=segredo&category=HOF");
  page.trackEvent("blog_list_view", { has_search: true });
  assert.equal(page.views().length, 1);
  assert.doesNotMatch(page.sent(), /segredo/);
  assert.match(page.sent(), /category=HOF/);
  // O Clarity gravaria o endereço completo por conta própria.
  assert.ok(!page.scripts.some((src) => src.includes("clarity")));
});

test("clicar no sumário não conta outra visualização", async () => {
  const page = await load("https://www.agendadoutor.com/blog/artigo");
  assert.ok(page.scripts.some((src) => src.includes("clarity")));
  page.trackRouteView("/blog/artigo");
  window.location.hash = "#fontes";
  page.trackRouteView("/blog/artigo#fontes");
  assert.equal(page.views().length, 1);
  window.location = new URL("https://www.agendadoutor.com/");
  page.trackRouteView("/");
  setTimeout(() => (document.title = "Início"), 80);
  await new Promise((resolve) => setTimeout(resolve, 300));
  assert.equal(page.views().length, 2);
  // O título novo chega depois da troca de rota.
  assert.equal(page.views()[1][2].page_title, "Início");
});

test("configuração chega antes de o script do Google se configurar sozinho", async () => {
  await load("https://www.agendadoutor.com/blog?q=segredo");
  const [first, second] = window.dataLayer.map((item) => [...item]);
  assert.equal(first[0], "set");
  assert.equal(first[1].send_page_view, false);
  assert.equal(first[1].page_location, "https://www.agendadoutor.com/blog");
  assert.equal(second[0], "js");
});

test("origem da visita separa IA, busca e redes sociais", async () => {
  for (const [referrer, channel] of [
    ["https://gemini.google.com/", "ai_assistant"],
    ["https://chatgpt.com/", "ai_assistant"],
    ["https://www.google.com/", "organic_search"],
    ["https://t.co/", "social"],
    ["https://netflix.com/", "referral"],
    ["", "direct"],
  ]) {
    const page = await load("https://www.agendadoutor.com/blog", { referrer });
    page.trackEvent("form_sent");
    assert.match(page.sent(), new RegExp(`"traffic_channel":"${channel}"`), referrer);
  }
});

test("domínio fora da lista não carrega nada", async () => {
  const page = await load("https://www.agendadoutor.com/blog", {
    hostname: "previa.vercel.app",
  });
  assert.equal(page.started, false);
  assert.deepEqual(page.scripts, []);
});

test("clique é medido pelo destino do link, sem marcar o botão", async () => {
  const page = await load("https://www.agendadoutor.com/");
  page.click({ href: "/register", text: " Começar\n agora ", section: "abertura" });
  page.click({ href: "https://wa.me/5511900000000", "aria-label": "WhatsApp", section: "rodape" });
  assert.deepEqual(page.events(), [
    ["cta_click", { page_section: "abertura", link_label: "Começar agora", traffic_channel: "direct" }],
    ["whatsapp_click", { page_section: "rodape", link_label: "WhatsApp", link_domain: "wa.me", traffic_channel: "direct" }],
  ]);
});

test("cada destino vira o evento certo", () => {
  const base = "https://www.agendadoutor.com/blog/artigo";
  for (const [href, event] of [
    ["/register", "cta_click"],
    ["https://app.agendadoutor.com/register?campanha=x", "cta_click"],
    ["https://outro.com/register", "nav_click"],
    ["/login", "login_click"],
    ["/suporte", "whatsapp_click"],
    ["https://api.whatsapp.com/send?phone=5511900000000", "whatsapp_click"],
    ["https://wa.me/?text=compartilhar", "nav_click"],
    ["/#faq", "nav_click"],
    ["/blog", "nav_click"],
  ])
    assert.equal(eventForLink(href, base), event, href);
});

test("clique em Começar agora leva o artigo aberto junto", async () => {
  const page = await load("https://www.agendadoutor.com/blog/artigo");
  page.setPageContext({ post_title: "Artigo X", post_category: "Gestão" });
  page.click({ href: "/register", text: "Começar agora", section: "menu" });
  assert.equal(page.events()[0][1].post_title, "Artigo X");
  page.setPageContext();
  page.click({ href: "/register", text: "Começar agora", section: "menu" });
  assert.equal(page.events()[1][1].post_title, undefined);
});

test("pergunta só conta ao abrir", async () => {
  const page = await load("https://www.agendadoutor.com/");
  const dataset = { trackEvent: "faq_open", trackLabel: "Quanto custa?" };
  page.click({ dataset, "aria-expanded": "false", section: "faq" });
  page.click({ dataset, "aria-expanded": "true", section: "faq" });
  assert.equal(page.events().length, 1);
  assert.equal(page.events()[0][1].link_label, "Quanto custa?");
});

test("nome fora do catálogo não é enviado", async () => {
  const page = await load("https://www.agendadoutor.com/");
  page.trackEvent("evento_inventado", { link_label: "x" });
  page.trackEvent("form_sent", { link_label: "questionario", email: "a@b.com" });
  assert.deepEqual(page.events().map(([name]) => name), ["form_sent"]);
  assert.doesNotMatch(page.sent(), /a@b\.com|evento_inventado/);
});
