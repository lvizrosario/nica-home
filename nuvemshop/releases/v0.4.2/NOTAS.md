# v0.4.2 — Guia de medidas compatível com as páginas da Nuvemshop

Data: 04/12/2026, America/Sao_Paulo. Proposta em revisão. **O CSS não muda**: `site.css` é idêntico ao da v0.4.1 já aplicado em produção, então não há novo `theme push`.

## Por que existe
As páginas de conteúdo da Nuvemshop limpam o HTML colado: removem `<style>`, `<script>`, `<iframe>` (fora de poucos domínios) e qualquer tag fora de uma lista curta (a, b, br, div, em, h1 a h6, i, img, ol, li, p, s, span, strong, table, thead, th, tbody, tr, td, u, ul). O `guia-medidas.html` da v0.4.1 usava `<section>`, `<caption>` e classes, que o editor removeria ou deixaria sem estilo. Fonte: Central de Ajuda, "Regras para inserir HTML nas páginas de conteúdo" (atualizada em 12/09/2025).

## O que contém
- `guia-medidas.html`: tabela de medidas P a GG só com tags permitidas e CSS inline (cores Espresso/Cream da marca), com rolagem horizontal em telas estreitas. Não depende do CSS global.
- `tabela-de-medidas.png`: arte original, para usar como imagem alternativa.
- `site.css` e `medidas.css`: iguais à v0.4.1 (as regras `.nica-medidas` ficam sem uso nesta página; são inofensivas).
- Teste automático (`npm run test:nuvemshop`) falha se o HTML do guia usar tag fora da lista.

## Como criar a página
Painel: Loja online > Páginas > + Criar > página em branco (ou o modelo "Guia de tamanhos") > título "Guia de medidas" > "Editor de texto em HTML" (fonte HTML) > colar o conteúdo de `guia-medidas.html` > Opções avançadas (SEO e endereço) > marcar o link no menu ou deixar em rascunho > Criar. Depois, ligar o link no rodapé (Ajuda) e na descrição dos produtos.

## Validação
Tags conferidas contra a lista da Nuvemshop por teste automático. Falta conferir a renderização na página real, em 1440, 390 e 320 px (depois da criação).

## Reversão
Despublicar ou apagar a página no painel. Nada no tema muda.
