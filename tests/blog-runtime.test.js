import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/blog.js";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { defaultBlogApiOrigin, renderBlog } from "../dist/server/entry-server.js";

test("blog SSR uses the existing LP API configuration without an extra environment variable", async () => {
  const originalFetch = globalThis.fetch;
  const keys = ["BLOG_API_ORIGIN", "VITE_API_URL", "VITE_API_BASE_URL"];
  const previous = Object.fromEntries(
    keys.map((key) => [key, process.env[key]]),
  );
  for (const key of keys) delete process.env[key];
  let upstream;
  globalThis.fetch = async (url) => {
    upstream = new URL(url);
    return Response.json({
      success: true,
      data: { items: [], pagination: { page: 1, pages: 1, total: 0 }, categories: [], tags: [] },
    });
  };
  const response = () => ({
    statusCode: 200,
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
    end() {
      return this;
    },
  });
  try {
    const res = response();
    await handler({ method: "GET", query: {}, headers: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(upstream.origin, new URL(defaultBlogApiOrigin).origin);
    assert.equal(upstream.pathname, "/v2/blog/posts");
    assert.match(res.body, /landing-header/);
    assert.match(res.body, /landing-footer/);
    process.env.BLOG_API_ORIGIN = "https://override.example.test";
    process.env.VITE_API_URL = "https://existing.example.test";
    await handler({ method: "GET", query: {}, headers: {} }, response());
    assert.equal(upstream.origin, "https://override.example.test");
  } finally {
    globalThis.fetch = originalFetch;
    for (const key of keys) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test("artigo expõe SEO/GEO completo e links rastreáveis no HTML inicial", async () => {
  const manifest = JSON.parse(
    readFileSync(new URL("../dist/.vite/manifest.json", import.meta.url), "utf8"),
  );
  const post = {
    _id: "1",
    slug: "teste",
    title: "Como reduzir faltas",
    excerpt: "Resumo",
    category: "Gestão",
    tags: ["agenda"],
    readingMinutes: 4,
    publishedAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-11-10T10:00:00Z",
    author: { name: "Dra. Ana" },
    contentHtml: "<p>um dois três</p>",
    sources: [{ title: "OMS", url: "https://who.int" }],
    related: [],
  };
  const html = await renderBlog("/blog/teste", { kind: "article", post }, manifest);
  assert.match(html, /"@type":"BlogPosting"/);
  assert.match(html, /"wordCount":3/);
  assert.match(html, /"citation"/);
  assert.match(html, /property="og:locale" content="pt_BR"/);
  assert.match(html, /property="article:section" content="Gestão"/);
  assert.match(html, /max-snippet:-1/);
  assert.match(html, /hreflang="x-default"/);
  assert.match(html, /data-track-event="blog_source_click"/);
  assert.match(html, /data-track-section="fim_do_artigo"/);
  // Só o CSS da entrada e do blog; e o artigo não se descreve como "Blog".
  assert.doesNotMatch(html, /(Lgpd|Privacy|Terms|Survey|Event|Changelog)[A-Za-z]*-[^"]*\.css/);
  const styles = [...html.matchAll(/<link rel="stylesheet" href="\/([^"]+)"/g)].map((match) => match[1]);
  const css = styles.map((file) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8")).join("");
  assert.match(css, /\.ad-blog-prose/);
  assert.doesNotMatch(html, /"@type":"WebPage","@id":"[^"]*#webpage"/);
  assert.match(html, /"@type":"Person","name":"Dra\. Ana"/);
  const team = await renderBlog("/blog/teste", { kind: "article", post: { ...post, author: { name: "Equipe Editorial do Agenda Doutor" } } }, manifest);
  assert.match(team, /"@type":"Organization","name":"Equipe Editorial/);
});

test("artigo é navegável por leitor de tela e usa só a marca na aba", async () => {
  const manifest = JSON.parse(
    readFileSync(new URL("../dist/.vite/manifest.json", import.meta.url), "utf8"),
  );
  const related = { _id: "2", slug: "outro", title: "Outro artigo", excerpt: "", category: "Gestão", publishedAt: "2026-11-01T10:00:00Z", author: { name: "Dra. Ana" } };
  const post = {
    ...related,
    _id: "1",
    slug: "teste",
    title: "Como reduzir faltas",
    readingMinutes: 4,
    tags: [],
    headings: [{ id: "secao-1", text: "Primeiros passos", level: 2 }],
    contentHtml:
      '<h2 id="secao-1">Primeiros passos</h2><ul><li><input disabled="" type="checkbox"> Alvará</li></ul><table><tr><td>1</td></tr></table>',
    sources: [{ title: "OMS", url: "https://www.who.int/pt" }],
    related: [related],
  };
  const html = await renderBlog("/blog/teste", { kind: "article", post }, manifest);
  const body = html.slice(html.indexOf('<div id="app">'), html.indexOf("window.__INITIAL_STATE__"));
  assert.match(html, /<link rel="icon" href="\/logo_brand\.svg"/);
  assert.match(body, /href="#blog-conteudo"[^>]*>Pular para o conteúdo/);
  assert.match(body, /<main id="blog-conteudo"[^>]*tabindex="-1"/);
  assert.equal(body.match(/<h1\b/g).length, 1);
  // O sumário vem antes do texto, na mesma ordem em que aparece no celular.
  assert.ok(body.indexOf('class="ad-blog-toc"') < body.indexOf('class="ad-blog-prose"'));
  assert.doesNotMatch(body, /type="checkbox"/);
  assert.match(body, /class="ad-blog-check" aria-hidden="true"/);
  assert.match(body, /role="region" aria-label="Tabela" tabindex="0"><table>/);
  assert.match(body, /<h3 class="ad-blog-card-title"/);
  assert.match(body, /aria-label="Ler artigo: Outro artigo"/);
  assert.match(body, /class="ad-blog-source-host"[^>]*>who\.int</);
  assert.match(html, /"accessibilityFeature":\[[^\]]*"tableOfContents"/);
  // Todo aria-labelledby aponta para um título que existe.
  for (const [, id] of body.matchAll(/aria-labelledby="([^"]+)"/g))
    assert.match(body, new RegExp(`id="${id}"`));
});

test("imagem de compartilhamento tem o tamanho anunciado, na home e na lista do blog", async () => {
  const file = readFileSync(new URL("../dist/og-image.jpg", import.meta.url));
  const { format, width, height } = await sharp(file).metadata();
  assert.deepEqual([format, width, height], ["jpeg", 1200, 630]);
  assert.ok(file.length < 300_000, "o WhatsApp ignora imagens pesadas");
  const manifest = JSON.parse(
    readFileSync(new URL("../dist/.vite/manifest.json", import.meta.url), "utf8"),
  );
  const result = { data: [], page: 1, pages: 1, total: 0, categories: [], tags: [] };
  const pages = [
    readFileSync(new URL("../dist/index.html", import.meta.url), "utf8"),
    await renderBlog("/blog", { kind: "index", result }, manifest),
  ];
  for (const html of pages) {
    assert.equal(html.match(/property="og:image"/g).length, 1);
    assert.match(html, /property="og:image" content="https:\/\/www\.agendadoutor\.com\/og-image\.jpg"/);
    assert.match(html, /property="og:image:width" content="1200"/);
    assert.match(html, /property="og:image:height" content="630"/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
  }
});
