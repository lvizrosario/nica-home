// Roda com: node --test .github/scripts/openbot-notify.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { assinar, montarRequisicao } from "./openbot-notify.mjs";

test("assinatura bate com openssl (formato do exemplo do openbot)", () => {
  const body = '{"type":"order.created","data":{"order":{"status":"paid"}}}';
  const esperado = execFileSync(
    "sh",
    ["-c", `printf '%s.%s.%s' 1700000000 abc123 '${body}' | openssl dgst -sha256 -hmac segredo | sed 's/^.* //'`],
    { encoding: "utf8" },
  ).trim();
  assert.equal(assinar("segredo", "1700000000", "abc123", body), esperado);
});

test("requisição traz os três headers do openbot", () => {
  const req = montarRequisicao({
    type: "pr.ready",
    data: { pr: { number: 7 } },
    secret: "segredo",
    timestamp: 1700000000,
    deliveryId: "abc123",
  });
  assert.equal(req.body, '{"type":"pr.ready","data":{"pr":{"number":7}}}');
  assert.equal(req.headers["X-OpenBot-Timestamp"], "1700000000");
  assert.equal(req.headers["X-OpenBot-Delivery-Id"], "abc123");
  assert.match(req.headers["X-OpenBot-Signature"], /^sha256=[0-9a-f]{64}$/);
});
