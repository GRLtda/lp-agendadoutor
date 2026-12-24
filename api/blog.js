import { readFile } from "node:fs/promises";
import {
  renderBlog,
  defaultBlogApiOrigin,
  blogList,
} from "../dist/server/entry-server.js";

const DAY = 86400;
let manifest;

/**
 * Guarda a resposta na CDN da Vercel. Depois de `fresh` segundos ela é
 * renovada em segundo plano e, se a API falhar, a última cópia boa continua no
 * ar por até `stale` segundos. O navegador sempre revalida.
 */
function cacheOnCdn(req, res, fresh, stale = 0) {
  if (req.method !== "GET") return;
  res.setHeader(
    "Vercel-CDN-Cache-Control",
    [
      "public",
      `s-maxage=${fresh}`,
      ...(stale
        ? [`stale-while-revalidate=${stale}`, `stale-if-error=${stale}`]
        : []),
    ].join(", "),
  );
}
const BROWSER_REVALIDATES = "public, max-age=0, must-revalidate";
export default async function handler(req, res) {
  if (!["GET", "HEAD"].includes(req.method)) return res.status(405).end();
  const path = Array.isArray(req.query.path)
    ? req.query.path.join("/")
    : req.query.path || "";
  if (
    !/^(?:[a-z0-9-]+|media\/[a-f0-9]{24}|sitemap\.xml|feed\.xml)?$/.test(path)
  )
    return res.status(404).end();
  res.setHeader("Cache-Control", "no-store");
  try {
    const origin =
      process.env.BLOG_API_ORIGIN ||
      process.env.VITE_API_URL ||
      process.env.VITE_API_BASE_URL ||
      defaultBlogApiOrigin;
    if (!origin) throw new Error("Configure the LP API origin");
    const upstreamOrigin = new URL(origin);
    if (
      !["https:", "http:"].includes(upstreamOrigin.protocol) ||
      upstreamOrigin.username ||
      upstreamOrigin.password
    )
      throw new Error("Invalid API origin");
    const params = new URLSearchParams();
    for (const key of ["q", "category", "tag", "sort", "page"])
      if (typeof req.query[key] === "string") params.set(key, req.query[key]);
    const asset = path.startsWith("media/") || path.endsWith(".xml");
    const url = new URL(
      asset
        ? `/blog/${path}`
        : path
          ? `/v2/blog/posts/${path}`
          : "/v2/blog/posts",
      upstreamOrigin,
    );
    if (!asset) url.search = params.toString();
    else if (path === "sitemap.xml" && req.query.page)
      url.searchParams.set("page", req.query.page);
    const response = await fetch(url, {
      signal: AbortSignal.timeout(15000),
      redirect: "manual",
      headers:
        asset && req.headers["if-none-match"]
          ? { "If-None-Match": req.headers["if-none-match"] }
          : {},
    });
    if (asset) {
      for (const key of [
        "content-type",
        "cache-control",
        "etag",
        "x-content-type-options",
      ])
        if (response.headers.has(key))
          res.setHeader(key, response.headers.get(key));
      if (response.status === 200) {
        if (path.endsWith(".xml")) {
          res.setHeader("Cache-Control", BROWSER_REVALIDATES);
          cacheOnCdn(req, res, 300, DAY);
        } else cacheOnCdn(req, res, DAY, 7 * DAY);
      } else if (response.status !== 304)
        res.setHeader("Cache-Control", "no-store");
      res.status(response.status);
      return req.method === "HEAD" || response.status === 304
        ? res.end()
        : res.send(Buffer.from(await response.arrayBuffer()));
    }
    let page;
    if (!response.ok)
      page = { kind: "error", status: response.status === 404 ? 404 : 503 };
    else {
      const body = await response.json();
      const data = path ? null : blogList(body);
      page = path
        ? { kind: "article", post: body.data }
        : data.page > data.pages
          ? { kind: "error", status: 404 }
          : { kind: "index", result: data };
    }
    manifest ||= JSON.parse(
      await readFile(
        new URL("../dist/.vite/manifest.json", import.meta.url),
        "utf8",
      ),
    );
    const html = await renderBlog(
      `/blog${path ? `/${path}` : ""}${params.size ? `?${params}` : ""}`,
      page,
      manifest,
    );
    res.status(page.status || 200);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    if (page.kind === "error") res.setHeader("X-Robots-Tag", "noindex");
    if (page.status === 503) res.setHeader("Retry-After", "120");
    else if (params.has("q"))
      // Busca: não guarda nem repassa o texto pesquisado à página seguinte.
      res.setHeader("Referrer-Policy", "strict-origin");
    else {
      res.setHeader("Cache-Control", BROWSER_REVALIDATES);
      // O 404 também é guardado, por pouco tempo, para substituir a cópia de
      // um artigo que saiu do ar.
      if (page.status === 404) cacheOnCdn(req, res, 60);
      else cacheOnCdn(req, res, 300, DAY);
    }
    return req.method === "HEAD" ? res.end() : res.send(html);
  } catch (error) {
    console.error("[blog] Failed to render public page:", error.message);
    res.removeHeader("Vercel-CDN-Cache-Control");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex");
    res.setHeader("Retry-After", "120");
    return res
      .status(503)
      .send(
        "O blog está temporariamente indisponível. Tente novamente em instantes.",
      );
  }
}
