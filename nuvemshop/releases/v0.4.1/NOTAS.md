# v0.4.1 — Baseline de produção + Tabela de medidas

Data: 03/12/2026, America/Sao_Paulo. Proposta em revisão; não publicada. Substitui a v0.4.0 como pacote a aplicar.

## Por que existe
Ao comparar o tema NICA staging (clone do Ipanema) com a loja, o `css_code` que está no ar mostrou ser **outra linhagem de CSS**, que não estava no repo: seções por id (`ns-section-newsletter_...`, `ns-section-faq_...`), newsletter com botão "→" por `::after`, FAQ em cartões com "+" por `::after`, rodapé Espresso, busca e menu "Minha conta" em pílula. O `site.css` da v0.4.0 (derivado da v0.3.0) não tem essas regras e, aplicado, as removeria da loja.

## O que contém
- `site.css` = CSS de produção capturado em 03/12/2026 (`../../baseline/producao-2026-12-03.css`, sem alteração) + bloco **Tabela de medidas** (`medidas.css`, igual ao da v0.4.0).
- `guia-medidas.html` (bloco Código) e `tabela-de-medidas.png` (arte original).
- Não inclui o cabeçalho em grade (v0.1.0/v0.2.0), o carrossel NEW IN com setas por hover, o bloco lifestyle/benefícios nem os estilos de newsletter/FAQ da v0.3.0. A produção já tem versões próprias de newsletter, FAQ e rodapé. O que for desejado das versões antigas deve entrar numa versão própria, decidida pelo Luiz.

## Aplicação
`node tools/nuvemshop-css.mjs --release v0.4.1 --settings config/settings_data.json --base nuvemshop/baseline/producao-2026-12-03.css`
A opção `--base` recusa a troca se o `css_code` atual não for idêntico ao baseline, evitando sobrescrever CSS que mudou depois.

## Validação
Script testado com arquivos de exemplo (aceita baseline igual, recusa diferente). Medidas validadas em 1440/390/320 px na v0.4.0 (mesmo bloco). Falta conferir a prévia do staging com esta versão.

## Pendências
- "MG longa" mantido até o Luiz confirmar; a tabela vale para todas as categorias (confirmado em 03/12/2026).
- Criar a página "Guia de medidas" no editor e ligar o link no rodapé e nos produtos.

## Reversão
Recolocar `baseline/producao-2026-12-03.css` no `css_code`. Merge não publica na Nuvemshop.
