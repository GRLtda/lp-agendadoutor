// Cobra a regra de docs/analytics.md: só eventos e parâmetros do catálogo.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { EVENTS, EXTRA_PARAMS, REPORT_PARAMS } from "../src/services/analyticsEvents.js";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const sources = readdirSync(new URL("src/", root), { recursive: true })
  .map((file) => `src/${String(file).replaceAll("\\", "/")}`)
  .filter((file) => /\.(vue|js)$/.test(file))
  .map((file) => [file, read(file)]);
const SERVICE = /^src\/services\/(behaviorAnalytics|analyticsEvents)\.js$/;
const guide = read("docs/analytics.md");
const HELP =
  "Use um evento que já existe em src/services/analyticsEvents.js; veja docs/analytics.md.";

test("código só usa eventos do catálogo", () => {
  const known = new Set(EVENTS);
  for (const [file, code] of sources) {
    if (SERVICE.test(file)) continue;
    for (const [, name] of code.matchAll(/[^:]data-track-event="([^"]+)"/g))
      assert.ok(known.has(name), `${file}: evento "${name}". ${HELP}`);
    for (const [, argument] of code.matchAll(/\btrackEvent\(\s*([^,)]+)/g)) {
      const name = argument.match(/^["']([^"']+)["']$/)?.[1];
      assert.ok(name && known.has(name), `${file}: trackEvent(${argument}). ${HELP}`);
    }
  }
});

test("ninguém envia métricas por fora do serviço", () => {
  for (const [file, code] of sources)
    if (!SERVICE.test(file))
      assert.doesNotMatch(code, /\bgtag\(|\bdataLayer\b|\bclarity\(/, `${file}: use trackEvent. ${HELP}`);
});

test("toda seção das páginas tem nome para ser medida", () => {
  for (const [file, code] of sources) {
    if (!/^src\/(components\/(home|event)\/|views\/(Home|Event)View)/.test(file)) continue;
    for (const [tag] of code.matchAll(/<section\b[^>]*>/g))
      assert.match(tag, /data-track-section="[a-z0-9_]+"/, `${file}: ${tag} sem data-track-section`);
  }
});

test("guia lista exatamente os eventos e parâmetros do catálogo", () => {
  const between = (start, end) => {
    const from = guide.indexOf(start);
    const to = guide.indexOf(end, from + 1);
    assert.ok(from >= 0 && to > from, `docs/analytics.md sem o trecho "${start}"`);
    return guide.slice(from, to);
  };
  const names = (text) =>
    [...text.matchAll(/^\| `([a-z_]+)`/gm)].map(([, name]) => name).sort();
  assert.deepEqual(names(between("## Eventos", "## Parâmetros")), ["page_view", ...EVENTS].sort());
  assert.deepEqual(names(between("## Parâmetros", "## Privacidade")), [...REPORT_PARAMS, ...EXTRA_PARAMS].sort());
});
