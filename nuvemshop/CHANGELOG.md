# Histórico

## v0.4.2 — 2026-12-04 — proposta, revisão pendente

- Guia de medidas reescrito só com tags e CSS inline aceitos pelas páginas de conteúdo da Nuvemshop (o editor removeria `<section>`, `<caption>` e classes da v0.4.1).
- CSS inalterado em relação à v0.4.1 (já em produção); sem novo push. Teste automático das tags permitidas.

## v0.4.1 — 2026-12-03 — proposta, revisão pendente

- Parte do CSS real de produção (baseline capturado em 03/12/2026) e acrescenta só a Tabela de medidas. Substitui a v0.4.0, que apagaria regras de newsletter, FAQ, rodapé e busca existentes na loja.
- `tools/nuvemshop-css.mjs --base` recusa a troca se o CSS atual não for o baseline. Não publicado.

## v0.4.0 — 2026-12-03 — proposta, revisão pendente

- Bloco Tabela de medidas (P a GG) em HTML acessível, com estilos em desktop e mobile 320px.
- FAQ passa a citar a tabela e o título ganha peso 700. Pacote completo baseado na v0.3.0. Não publicado.

## v0.3.0 — 2026-10-06 — proposta, revisão pendente

- NEW IN com quatro colunas nativas e setas por hover/foco; grade de categorias em três colunas desktop.
- Blocos de lifestyle/benefícios/FAQ, foto de campanha e plano para newsletter nativa e rodapé Espresso.
- Pacote CSS completo e incremental, textos e instruções do editor. Integração e cadastro de blocos pendentes; não publicado.

## v0.2.0 — 2026-10-05 — proposta, revisão pendente

- Busca abre abaixo do acionador em telas a partir de 1024px, com painel Cream, borda Oat e textos Espresso.
- Ajuste de alinhamento entre 1024 e 1199px para manter o painel dentro da tela.
- Três banners desktop: campanha principal, conforto/qualidade e lifestyle NICA CLUB.
- Inclui orientações para upload, botões nativos, reversão e prompts de geração. Não publicado.

## v0.1.1 — 2026-10-05 — proposta, revisão pendente

- Centralização conjunta do ícone e texto de frete a partir de 1024px.
- Grade com laterais iguais mantém o frete central mesmo com o bloco NICA CLUB ao lado.
- Mobile segue comportamento nativo. Pacote completo e incremento frete.css disponíveis.
- Na inspeção atual, somente o frete aparece na faixa e já está centralizado. Aplicação deste pacote não confirmada.

## v0.1.0 — 2026-10-05 — proposta, revisão pendente

- Primeiro pacote versionado do CSS de cabeçalho já entregue.
- Menu à esquerda, logo central e ações à direita a partir de 1200px.
- Cabeçalho de 88px, logo de 150px de largura e ícones de 18px.
- Inclui captura da prévia e limitações conhecidas.
- CSS preservado sem mudanças funcionais nesta organização.
- Publicação na Nuvemshop não confirmada.
