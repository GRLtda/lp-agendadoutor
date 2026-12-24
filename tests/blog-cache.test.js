import test from "node:test";
import assert from "node:assert/strict";
import handler from "../api/blog.js";

const list = { data: [], page: 1, pages: 1, total: 0, categories: [] };
const cdn = "Vercel-CDN-Cache-Control";

async function call(query, upstream, { method = "GET", headers = {} } = {}) {
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  globalThis.fetch = async () => upstream();
  console.error = () => {};
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(key, value) {
      const same = Object.keys(this.headers).find(
        (name) => name.toLowerCase() === key.toLowerCase(),
      );
      this.headers[same || key] = value;
    },
    removeHeader(key) {
      delete this.headers[key];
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
  };
  try {
    await handler({ method, query, headers }, res);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
  return res;
}

test("lista fica 5 minutos na CDN e resiste a um dia de API fora do ar", async () => {
  const res = await call({}, () => Response.json(list));
  assert.equal(res.statusCode, 200);
  assert.match(res.headers[cdn], /s-maxage=300/);
  assert.match(res.headers[cdn], /stale-while-revalidate=86400/);
  assert.match(res.headers[cdn], /stale-if-error=86400/);
  // no-store/no-cache/private impediriam a CDN de guardar a página.
  assert.equal(res.headers["Cache-Control"], "public, max-age=0, must-revalidate");
});

test("falha da API nunca é guardada e pede nova visita ao buscador", async () => {
  const failures = [
    () => new Response("", { status: 500 }),
    () => new Response("", { status: 429 }),
    () => {
      throw new Error("offline");
    },
  ];
  for (const upstream of failures) {
    const res = await call({}, upstream);
    assert.equal(res.statusCode, 503);
    assert.equal(res.headers[cdn], undefined);
    assert.equal(res.headers["Cache-Control"], "no-store");
    assert.equal(res.headers["Retry-After"], "120");
  }
});

test("artigo retirado vira 404 guardado por só um minuto, sem cópia antiga", async () => {
  const res = await call({ path: "saiu-do-ar" }, () => new Response("", { status: 404 }));
  assert.equal(res.statusCode, 404);
  assert.equal(res.headers[cdn], "public, s-maxage=60");
  assert.equal(res.headers["X-Robots-Tag"], "noindex");
});

test("busca não é guardada nem repassa o texto pesquisado", async () => {
  const res = await call({ q: "botox" }, () => Response.json(list));
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers[cdn], undefined);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.equal(res.headers["Referrer-Policy"], "strict-origin");
});

test("sitemap e imagens são guardados; erro neles não é", async () => {
  const xml = await call({ path: "sitemap.xml" }, () =>
    new Response("<urlset/>", { headers: { "cache-control": "no-store" } }),
  );
  assert.match(xml.headers[cdn], /s-maxage=300/);
  assert.equal(
    xml.headers["Cache-Control"] || xml.headers["cache-control"],
    "public, max-age=0, must-revalidate",
  );
  const path = `media/${"a".repeat(24)}`;
  const immutable = { "cache-control": "public, max-age=31536000, immutable" };
  const image = await call({ path }, () => new Response("x", { headers: immutable }));
  assert.match(image.headers[cdn], /s-maxage=86400/);
  const broken = await call({ path }, () => new Response("x", { status: 500, headers: immutable }));
  assert.equal(broken.statusCode, 500);
  assert.equal(broken.headers[cdn], undefined);
  assert.equal(broken.headers["Cache-Control"], "no-store");
});

test("HEAD não ocupa o lugar da página completa na CDN", async () => {
  const res = await call({}, () => Response.json(list), { method: "HEAD" });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers[cdn], undefined);
});
