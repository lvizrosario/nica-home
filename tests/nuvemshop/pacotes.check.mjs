// Verificações dos pacotes Nuvemshop e do script de aplicação (sem navegador).
// Rodar: npm run test:nuvemshop  (node --test). Extensão .check.mjs evita o Playwright.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const raiz = new URL("../../", import.meta.url).pathname;
const nuvem = join(raiz, "nuvemshop");
const releases = readdirSync(join(nuvem, "releases")).filter((d) => /^v\d+\.\d+\.\d+$/.test(d));
const ler = (...p) => readFileSync(join(nuvem, ...p), "utf8");
const semver = (v) => v.slice(1).split(".").map(Number);
const ordem = (a, b) => { const [x, y] = [semver(a), semver(b)]; return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
const ultima = releases.filter((r) => existsSync(join(nuvem, "releases", r, "site.css"))).sort(ordem).at(-1);

function chavesBalanceadas(css) {
  const semComentarios = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/'[^']*'|"[^"]*"/g, '""');
  let n = 0;
  for (const c of semComentarios) { if (c === "{") n++; if (c === "}") n--; if (n < 0) return false; }
  return n === 0;
}

test("toda release tem NOTAS.md e consta no CHANGELOG", () => {
  const changelog = ler("CHANGELOG.md");
  for (const r of releases) {
    assert.ok(existsSync(join(nuvem, "releases", r, "NOTAS.md")), `${r} sem NOTAS.md`);
    assert.ok(changelog.includes(`## ${r} `), `${r} ausente do CHANGELOG`);
  }
});

test("CSS das releases e do baseline têm chaves balanceadas", () => {
  const arquivos = [];
  for (const r of releases) for (const f of readdirSync(join(nuvem, "releases", r))) if (f.endsWith(".css")) arquivos.push(["releases", r, f]);
  for (const f of readdirSync(join(nuvem, "baseline"))) if (f.endsWith(".css")) arquivos.push(["baseline", f]);
  assert.ok(arquivos.length > 0);
  for (const a of arquivos) assert.ok(chavesBalanceadas(ler(...a)), `chaves desbalanceadas em ${a.join("/")}`);
});

test("a release mais recente preserva o baseline de produção", () => {
  const baselines = readdirSync(join(nuvem, "baseline")).filter((f) => f.endsWith(".css"));
  assert.ok(baselines.length > 0, "sem baseline");
  const baseline = ler("baseline", baselines.sort().at(-1)).trim();
  const css = ler("releases", ultima, "site.css");
  assert.ok(css.startsWith(baseline), `${ultima}/site.css não começa com o baseline; aplicá-lo apagaria CSS da loja`);
});

// Regras da Nuvemshop para HTML em páginas de conteúdo (Central de Ajuda, 12/09/2025):
// só estas tags; sem <style>, <script> ou <iframe>; CSS apenas inline (atributo style).
const TAGS_PERMITIDAS = new Set("a b br div em h1 h2 h3 h4 h5 h6 i img ol li p s span strong table thead th tbody tr td u ul".split(" "));

test("guia-medidas.html só usa tags e atributos aceitos pelas páginas da Nuvemshop", () => {
  const html = ler("releases", ultima, "guia-medidas.html");
  const usadas = new Set([...html.matchAll(/<\/?([a-z][a-z0-9]*)/gi)].map((m) => m[1].toLowerCase()));
  const proibidas = [...usadas].filter((t) => !TAGS_PERMITIDAS.has(t));
  assert.deepEqual(proibidas, [], `tags removidas pelo editor: ${proibidas.join(", ")}`);
  assert.ok(!/\son[a-z]+\s*=/i.test(html), "atributo de evento não é aceito");
});

test("guia-medidas.html tem tamanhos P a GG e 6 medidas completas", () => {
  const html = ler("releases", ultima, "guia-medidas.html");
  const cabecalho = [...html.match(/<thead>[\s\S]*?<\/thead>/)[0].matchAll(/<th[^>]*>([^<]*)<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(cabecalho.slice(1), ["P", "M", "G", "GG"]);
  const linhas = [...html.match(/<tbody>[\s\S]*?<\/tbody>/)[0].matchAll(/<tr>([\s\S]*?)<\/tr>/g)];
  assert.equal(linhas.length, 6);
  for (const [, l] of linhas) assert.equal([...l.matchAll(/<td[ >]/g)].length, 5, "linha deve ter rótulo + 4 tamanhos");
});

const script = join(raiz, "tools", "nuvemshop-css.mjs");
const baselineArq = join(nuvem, "baseline", readdirSync(join(nuvem, "baseline")).filter((f) => f.endsWith(".css")).sort().at(-1));
function settings(css, extra = {}) {
  const dir = mkdtempSync(join(tmpdir(), "nica-"));
  const arq = join(dir, "settings_data.json");
  writeFileSync(arq, JSON.stringify({ current: { css_code: css, cor: "#3e2c23", ...extra } }, null, 2) + "\n");
  return arq;
}
const rodar = (...args) => spawnSync("node", [script, ...args], { encoding: "utf8" });

test("script grava a release no css_code e preserva as outras chaves", () => {
  const arq = settings("body{}");
  const r = rodar("--release", ultima, "--settings", arq);
  assert.equal(r.status, 0, r.stderr);
  const d = JSON.parse(readFileSync(arq, "utf8"));
  assert.equal(d.current.css_code, ler("releases", ultima, "site.css"));
  assert.equal(d.current.cor, "#3e2c23");
  assert.equal(rodar("--release", ultima, "--settings", arq, "--check").status, 0);
});

test("--base aceita o baseline idêntico e recusa CSS diferente", () => {
  const ok = settings(readFileSync(baselineArq, "utf8"));
  assert.equal(rodar("--release", ultima, "--settings", ok, "--base", baselineArq).status, 0);
  const diferente = settings("outro css");
  const r = rodar("--release", ultima, "--settings", diferente, "--base", baselineArq);
  assert.equal(r.status, 1);
  assert.equal(JSON.parse(readFileSync(diferente, "utf8")).current.css_code, "outro css");
});

test("script recusa arquivo sem css_code ou release inválida", () => {
  const dir = mkdtempSync(join(tmpdir(), "nica-"));
  const vazio = join(dir, "s.json");
  writeFileSync(vazio, "{}");
  assert.equal(rodar("--release", ultima, "--settings", vazio).status, 1);
  assert.equal(rodar("--release", "../x", "--settings", vazio).status, 2);
});
