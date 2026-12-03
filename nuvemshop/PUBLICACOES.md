# Registro de aplicação na loja

Nenhuma publicação confirmada por este fluxo.

Para cada aplicação, registrar: versão, PR aprovado, data/hora (America/Sao_Paulo), responsável, referência da cópia anterior, verificações após publicação e eventual reversão. Não registrar como publicado com base apenas no merge do PR.

## v0.4.1 — 03/12/2026 (noite, America/Sao_Paulo)

- Aplicada no tema em produção Ipanema (id 14534885) por Luiz, via `nuvemshop theme push` da pasta `theme-prod`. Enviou só `config/settings_data.json` (1 atualizado, 0 apagados, 332 inalterados). Houve `--base` conferindo o baseline `nuvemshop/baseline/producao-2026-12-03.css`.
- Cópia anterior: `~/nica-backups/settings_data.prod.*.json` na máquina do Luiz (CSS anterior = baseline).
- Verificação após aplicar (navegador do app, 1440 e 390 px): CSS `.nica-medidas` presente, newsletter "→", FAQ "+", rodapé Espresso, busca em pílula e fundo da newsletter inalterados, sem rolagem horizontal, sem erros de console.
- Pendente: criar a página "Guia de medidas" e conferir o bloco em produção.
- Reversão: restaurar o backup em `config/settings_data.json` e `theme push --theme-id 14534885`.
