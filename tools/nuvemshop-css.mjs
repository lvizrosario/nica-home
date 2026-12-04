#!/usr/bin/env node
// Grava o site.css de uma release no campo css_code de config/settings_data.json
// (mesmo campo do "Edição avançada de CSS" do editor da Nuvemshop).
// Uso: node tools/nuvemshop-css.mjs --release vX.Y.Z --settings theme/config/settings_data.json [--base nuvemshop/baseline/arquivo.css] [--check] [--force]
// --base: só grava se o css_code atual for idêntico ao arquivo informado (evita apagar CSS de produção que não está no repo).
import { readFileSync, writeFileSync } from "node:fs";

const KEY = "css_code";
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i < 0 ? null : args[i + 1]; };
const release = opt("release");
const settings = opt("settings");
const check = args.includes("--check");
const base = opt("base");
const force = args.includes("--force");
if (!release || !settings) { console.error("Uso: --release vX.Y.Z --settings <settings_data.json> [--check]"); process.exit(2); }
if (!/^v\d+\.\d+\.\d+$/.test(release)) { console.error("Release inválida."); process.exit(2); }

const css = readFileSync(new URL(`../nuvemshop/releases/${release}/site.css`, import.meta.url), "utf8");
const raw = readFileSync(settings, "utf8");
const data = JSON.parse(raw);

// Encontra todos os objetos que têm a chave css_code (a posição exata varia por tema).
const owners = [];
(function walk(n) {
  if (n && typeof n === "object") {
    if (typeof n[KEY] === "string") owners.push(n);
    for (const v of Object.values(n)) walk(v);
  }
})(data);

if (owners.length !== 1) {
  console.error(`Esperava 1 campo ${KEY} em ${settings}, achei ${owners.length}. Nada foi alterado.`);
  process.exit(1);
}
const same = owners[0][KEY] === css;
if (check) { console.log(same ? "CSS em sincronia" : "CSS diferente da release"); process.exit(same ? 0 : 1); }

if (base && !force) {
  const expected = readFileSync(base, "utf8");
  if (owners[0][KEY].trim() !== expected.trim()) {
    console.error(`O css_code atual difere de ${base}. Nada foi alterado. Use --force só se tiver certeza.`);
    process.exit(1);
  }
}
owners[0][KEY] = css;
const indent = /^\{\n( +)"/.exec(raw)?.[1].length ?? 2;
writeFileSync(settings, JSON.stringify(data, null, indent) + (raw.endsWith("\n") ? "\n" : ""));
console.log(`${KEY} atualizado com ${release} (${css.length} caracteres). Outras chaves preservadas.`);
