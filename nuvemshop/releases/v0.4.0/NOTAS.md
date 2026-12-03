# v0.4.0 — Guia de medidas (preparação MOVE 01)

Data: 03/12/2026, America/Sao_Paulo. Proposta em revisão; não publicada. Lançamento da marca previsto para 15/12/2026 (coleção MOVE 01).

## O que muda
- Título do FAQ (`.nica-faq h2`) de peso 300 para 700, mais espesso que o texto da seção (400) e alinhado à regra de títulos em negrito de `docs/marca.md`.
- Novo bloco **Tabela de medidas** em HTML real (`guia-medidas.html`), acessível (caption, `th scope`, região rolável por teclado), com os valores da arte `Tabela_de_medidas.png` fornecida pelo Luiz. Medidas em centímetros; busto, cintura, quadril e comprimentos (MG longa, legging, calça) nos tamanhos P, M, G e GG.
- Estilos em `medidas.css`, já incluídos em `site.css` (pacote completo = v0.3.0 + medidas). Não aplicar `medidas.css` junto com `site.css`.
- `tabela-de-medidas.png`: arte original, para upload como imagem alternativa na página "Guia de medidas".
- `faq.html`: a resposta "Como escolher meu tamanho?" agora cita a Tabela de medidas.
- Demais arquivos (`lifestyle-beneficios.html`) copiados da v0.3.0 sem alteração.

## Aplicação no editor
1. Criar a página "Guia de medidas" e colar `guia-medidas.html` em bloco Código (ou usar a imagem). Copiar o URL real para o rodapé (Ajuda) e para os produtos.
2. Substituir o bloco anterior da NICA pelo `site.css` desta pasta, após salvar cópia do CSS global atual.

## Validação feita
Prévia isolada em 1440, 390 e 320 px sem rolagem horizontal da página (`medidas-1440.png`, `medidas-320.png`). Fonte real Jost/Raleway não foi carregada na prévia. Não validado dentro do tema Ipanema.

## Pendências
- Confirmar com o Luiz se a tabela vale para todas as categorias e se "MG longa" deve ter outro nome.
- Categoria One Piece, SKUs (`docs/produto.md`) e produtos MOVE 01 dependem de cadastro no painel; nenhum CSS os cria.
- "MG longa" mantido como está até o Luiz confirmar o nome. Validade da tabela para todas as categorias em aberto.

## Reversão
Restaurar o CSS da v0.3.0 e remover o bloco Código da página de medidas. Merge não publica na Nuvemshop.
