#!/usr/bin/env node
// Dispara um webhook assinado para o openbot (agentes Buggy, Luna e Agulha).
//
// Uso:
//   node .github/scripts/openbot-notify.mjs --type pr.ready --data '{"pr":{"number":7}}'
//   node .github/scripts/openbot-notify.mjs --type pr.ready --data-file payload.json
//   node .github/scripts/openbot-notify.mjs --type ping --dry-run
//
// Variáveis de ambiente (nunca passe por argumento nem commite):
//   OPENBOT_WEBHOOK_URL     URL completa do webhook (trate como segredo)
//   OPENBOT_WEBHOOK_SECRET  segredo usado no HMAC SHA-256
//
// Assinatura: HMAC-SHA256 de "<timestamp>.<deliveryId>.<body>" em hexadecimal,
// enviada em X-OpenBot-Signature como "sha256=<hex>". Sem dependências externas.

import { createHmac, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function assinar(secret, timestamp, deliveryId, body) {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${deliveryId}.${body}`)
    .digest("hex");
}

export function montarRequisicao({ type, data, secret, timestamp, deliveryId }) {
  const body = JSON.stringify({ type, data });
  const ts = String(timestamp ?? Math.floor(Date.now() / 1000));
  const id = deliveryId ?? randomBytes(16).toString("hex");
  return {
    body,
    headers: {
      "Content-Type": "application/json",
      "X-OpenBot-Timestamp": ts,
      "X-OpenBot-Delivery-Id": id,
      "X-OpenBot-Signature": `sha256=${assinar(secret, ts, id, body)}`,
    },
  };
}

function lerArgs(argv) {
  const args = { dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--type") args.type = argv[++i];
    else if (a === "--data") args.data = argv[++i];
    else if (a === "--data-file") args.dataFile = argv[++i];
    else throw new Error(`Argumento desconhecido: ${a}`);
  }
  return args;
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function enviar(url, { body, headers }) {
  const tentativas = 3;
  let ultimo;
  for (let n = 1; n <= tentativas; n++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers,
        body,
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return res.status;
      const detalhe = (await res.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 200);
      ultimo = new Error(`HTTP ${res.status}${detalhe ? ` (${detalhe})` : ""}`);
      // 4xx (exceto 408/429) não adianta repetir: assinatura, URL ou payload errados.
      if (res.status < 500 && res.status !== 408 && res.status !== 429) throw ultimo;
    } catch (err) {
      ultimo = err;
      if (/^HTTP 4/.test(err.message) && !/^HTTP (408|429)/.test(err.message)) throw err;
    }
    if (n < tentativas) await esperar(1000 * 2 ** (n - 1));
  }
  throw ultimo;
}

async function main() {
  const args = lerArgs(process.argv.slice(2));
  if (!args.type) throw new Error("Informe --type (ex.: pr.ready).");

  let data = {};
  if (args.dataFile) data = JSON.parse(readFileSync(args.dataFile, "utf8"));
  else if (args.data) data = JSON.parse(args.data);

  const secret = process.env.OPENBOT_WEBHOOK_SECRET;
  const url = process.env.OPENBOT_WEBHOOK_URL;

  if (args.dryRun) {
    const req = montarRequisicao({ type: args.type, data, secret: secret || "dry-run-secret" });
    console.log("[dry-run] nada foi enviado.");
    console.log(JSON.stringify({ headers: req.headers, body: JSON.parse(req.body) }, null, 2));
    return;
  }

  if (!url || !secret) {
    throw new Error("Defina OPENBOT_WEBHOOK_URL e OPENBOT_WEBHOOK_SECRET.");
  }
  if (!/^https:\/\//.test(url)) throw new Error("OPENBOT_WEBHOOK_URL deve usar https.");

  const req = montarRequisicao({ type: args.type, data, secret });
  const status = await enviar(url, req);
  // Nunca imprima a URL: ela identifica o webhook.
  console.log(`openbot: ${args.type} entregue (HTTP ${status}, delivery ${req.headers["X-OpenBot-Delivery-Id"]}).`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((err) => {
    console.error(`openbot: falha ao enviar — ${err.message}`);
    process.exit(1);
  });
}
