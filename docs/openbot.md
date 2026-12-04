# Integração com o openbot (agentes Buggy, Luna e Agulha)

O GitHub Actions avisa o openbot quando algo relevante acontece no repositório. O openbot aciona os agentes por webhook e eles devolvem o resultado no PR (check ou comentário) ou criam issues.

```
PR aberto → workflow "Qualidade" passa → workflow "Openbot (PR pronto)" → webhook pr.ready
                                                                          ↓
                                      Buggy / Luna / Agulha → check, comentário ou issue no GitHub
```

## O que existe no repo

| Arquivo | Função |
| --- | --- |
| `.github/scripts/openbot-notify.mjs` | Monta o body, assina (HMAC SHA-256) e envia com retry. Sem dependências. Aceita `--dry-run`. |
| `.github/scripts/openbot-notify.test.mjs` | Confere que a assinatura bate com o `openssl` do exemplo. Rode com `node --test .github/scripts/openbot-notify.test.mjs`. |
| `.github/actions/openbot-notify/action.yml` | Action reutilizável. Qualquer workflow chama com `type`, `data` e os dois secrets. |
| `.github/workflows/openbot-pr.yml` | Dispara `pr.ready` depois que "Qualidade" passa num PR. Também tem disparo manual de teste. |

Para outros eventos, use a mesma action em qualquer workflow:

```yaml
- uses: ./.github/actions/openbot-notify
  with:
    type: staging.deployed
    data: '{"theme":"NICA staging","preview_url":"https://..."}'
    webhook-url: ${{ secrets.OPENBOT_WEBHOOK_URL }}
    webhook-secret: ${{ secrets.OPENBOT_WEBHOOK_SECRET }}
```

Por padrão uma falha no envio vira aviso e não derruba o CI (`fail-on-error: "true"` muda isso).

## Contrato da request

`POST` na URL do webhook, `Content-Type: application/json`, body compacto `{"type": "...", "data": {...}}`.

| Header | Valor |
| --- | --- |
| `X-OpenBot-Timestamp` | segundos Unix |
| `X-OpenBot-Delivery-Id` | 16 bytes aleatórios em hex (único por envio) |
| `X-OpenBot-Signature` | `sha256=` + HMAC SHA-256 hex de `"<timestamp>.<deliveryId>.<body>"` com `OPENBOT_WEBHOOK_SECRET` |

O HMAC é calculado sobre o body exato enviado. Quem valida deve usar o corpo bruto, antes de qualquer parse.

## Eventos

### `pr.ready`
Disparado quando o CI de um PR termina com sucesso (PR em rascunho incluso; use `pr.draft` para decidir).

```json
{
  "type": "pr.ready",
  "data": {
    "repository": "lvizrosario/nica-home",
    "pr": {
      "number": 7,
      "url": "https://github.com/lvizrosario/nica-home/pull/7",
      "title": "Título do PR",
      "branch": "claude/exemplo",
      "base": "main",
      "sha": "<sha do commit testado>",
      "draft": true,
      "author": "lvizrosario"
    },
    "ci": { "conclusion": "success", "run_url": "https://github.com/.../actions/runs/123" }
  }
}
```

### `staging.deployed` (a ser enviado pelo deploy do tema "NICA staging")
```json
{ "repository": "lvizrosario/nica-home", "sha": "...", "theme": "NICA staging", "preview_url": "https://...", "run_url": "https://github.com/.../actions/runs/123" }
```

### `store.published` (a ser enviado quando o tema for publicado)
```json
{ "repository": "lvizrosario/nica-home", "version": "v0.3.0", "sha": "...", "published_by": "login", "run_url": "https://github.com/.../actions/runs/123" }
```

`staging.deployed` e `store.published` ainda não são disparados por nenhum workflow: basta o workflow de deploy chamar a action acima depois do passo de publicação.

### `ci.failed`
Disparado quando o workflow "Qualidade" falha num PR. Mesmo payload do `pr.ready`, com `ci.conclusion` igual a `failure` (ou o que o GitHub informou). Quem atua: Agulha.

### `ping`
Só para testar a ligação (disparo manual do workflow).

## Rotina única no openbot

O repositório envia tudo para **uma URL só**. Quem decide qual agente atua é o openbot, pelo campo `type` (e por `data.pr.draft`).

| `type` | Condição | Quem atua |
| --- | --- | --- |
| `pr.ready` | `data.pr.draft == false` | Buggy (testes) e depois Luna (revisão) |
| `pr.ready` | `data.pr.draft == true` | ninguém (ou só Buggy, se preferir) |
| `staging.deployed` | sempre | Buggy (testa o staging) |
| `store.published` | sempre | Agulha (registro e acompanhamento) |
| `ci.failed` | sempre | Agulha (abre issue ou comenta no PR) |
| `ping` | sempre | nenhum (só confirma a ligação) |

Duas formas de montar no openbot (use a que a tela permitir):

1. **Routine Flow** com gatilho webhook: um nó de condição por `type`/`draft`, cada ramo encadeando os agentes com handoff (por exemplo `pr.ready` → Buggy → Luna).
2. **Agulha como líder**: o webhook aciona só a Agulha, com a instrução "leia `type` e `data` e delegue: pr.ready sem rascunho → Buggy e depois Luna; staging.deployed → Buggy; demais → você mesma". Funciona mesmo se a rotina não tiver nós condicionais.

As execuções costumam rodar uma por vez por causa dos limites de uso das APIs de IA, então esperam em fila. Por isso Buggy e Luna rodam em sequência, e o `pr.ready` não deve ser enviado para PR em rascunho se você não quiser gastar execução à toa.

## O que o Luiz precisa configurar

1. **Secrets do repo** (Settings → Secrets and variables → Actions → New repository secret):
   - `OPENBOT_WEBHOOK_URL`: a URL completa do webhook do openbot. Ela identifica o webhook, então vale como segredo: não colar em issue, PR ou log. Como já apareceu numa conversa, vale regenerar a URL/segredo no openbot antes de ir para produção.
   - `OPENBOT_WEBHOOK_SECRET`: o segredo de assinatura do webhook.
2. **Token do GitHub para os agentes** (configurado do lado do openbot, não neste repo): fine-grained PAT ou GitHub App restrito a `lvizrosario/nica-home` com:
   - `Checks: write` (para o agente publicar o check) ou `Pull requests: write` / `Issues: write` (comentários no PR);
   - `Issues: write` (Agulha, o agente de project manager, criar issues);
   - `Contents: read`, `Metadata: read`.
   Um GitHub App é melhor que PAT: o check aparece com o nome do agente. Com PAT, publique como comentário.
3. **Check obrigatório** (Settings → Branches → regra da `main` → Require status checks):
   - Marque `qualidade` (job do workflow "Qualidade") assim que o PR #6 for mergeado.
   - Para exigir a revisão dos agentes, marque também o nome do check que Buggy/Luna publicarem (só aparece na lista depois da primeira execução).
4. **Merge da ordem**: o workflow `Openbot (PR pronto)` depende do workflow "Qualidade" (PR #6) e, por ser `workflow_run`, só passa a funcionar depois que os dois estiverem na `main`. Antes disso dá para testar a ligação pelo disparo manual (Actions → "Openbot (PR pronto)" → Run workflow, tipo `ping`), também só depois do merge.
5. **No openbot**: criar as rotinas por evento uma única rotina (veja "Rotina única no openbot") e configurar a validação da assinatura com o mesmo segredo.

## Teste local sem enviar nada

```bash
node .github/scripts/openbot-notify.mjs --type pr.ready --data '{"pr":{"number":7}}' --dry-run
```

Para enviar de verdade da sua máquina, exporte `OPENBOT_WEBHOOK_URL` e `OPENBOT_WEBHOOK_SECRET` na sessão do terminal (nunca em arquivo versionado) e rode o mesmo comando sem `--dry-run`.
