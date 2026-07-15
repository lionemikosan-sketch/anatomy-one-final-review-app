import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the anatomy review app", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /解剖学Ⅰ 前期期末試験復習アプリ/);
  assert.match(html, /各骨/);
  assert.match(html, /ランダム/);
  assert.match(html, /苦手克服/);
  assert.match(html, /元資料の赤文字141語のみを収録/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/);
});

test("contains the required study behavior and no starter preview", async () => {
  const [page, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /const STORAGE_KEY/);
  assert.match(page, /mode === "weak"/);
  assert.match(page, /shuffleCards\(ALL_CARDS\)/);
  assert.match(page, /answer\("wrong"\)/);
  assert.match(page, /answer\("correct"\)/);
  assert.match(layout, /lang="ja"/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  await assert.rejects(access(new URL("../app/_sites-preview", import.meta.url)));
  await assert.rejects(access(new URL("../public/og.png", root)));
});
