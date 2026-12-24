import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { transformWithEsbuild } from "vite";

const source = readFileSync(
  new URL("../src/services/behaviorAnalytics.js", import.meta.url),
  "utf8",
);
let copy = 0;

/** Carrega o módulo como em produção, com um navegador mínimo. */
async function load(href, { referrer = "", hostname } = {}) {
  const env = {
    DEV: false,
    MODE: "production",
    VITE_CLARITY_PROJECT_ID: "clarity-teste",
    VITE_GA_MEASUREMENT_ID: "G-TESTE",
    VITE_ANALYTICS_ALLOWED_HOSTS: "www.agendadoutor.com",
  };
  const { code } = await transformWithEsbuild(source, "behaviorAnalytics.js", {
    define: { "import.meta.env": JSON.stringify(env) },
  });
  const scripts = [];
  const storage = new Map();
  const location = new URL(href);
  if (hostname) location.hostname = hostname;
  globalThis.window = { location };
  globalThis.document = {
    referrer,
    title: "Teste",
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script.src) },
    addEventListener() {},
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
  return { ...module, started, scripts, sent, views };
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
  assert.equal(page.views().length, 2);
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
    page.trackEvent("teste");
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
