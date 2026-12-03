# Fluxo de aplicação na Nuvemshop (CLI)

O CSS da NICA vive no campo `css_code` de `config/settings_data.json` do tema (o mesmo "Edição avançada de CSS" do editor). Esse arquivo pode ser enviado pela CLI sem `theme fork`. Nada aqui publica o tema: `theme publish` é sempre manual.

Tema de teste: **NICA staging** (id 15032884, clone do Ipanema). Produção: Ipanema (id 14534885). Nunca use `--published` nem o id de produção em `push`.

## Passo a passo (na pasta `theme/`, ignorada pelo Git)
1. `nuvemshop theme pull --theme-id 15032884` traz o estado atual, inclusive ajustes feitos no editor.
2. `node ../tools/nuvemshop-css.mjs --release vX.Y.Z --settings config/settings_data.json` troca só o `css_code`.
3. Conferir com `--check` (deve dizer "CSS em sincronia"). Guardar antes uma cópia de `config/settings_data.json` para desfazer.
4. `nuvemshop theme push --theme-id 15032884` e depois `nuvemshop theme preview --theme-id 15032884`.
5. Validar a prévia (1440, 390, 320 px). Só então publicar: `nuvemshop theme publish --theme-id 15032884` com aprovação do Luiz, registrando em `PUBLICACOES.md`.

## Teste real (03/12/2026)
No tema NICA staging (15032884): `pull` (333 arquivos), script com a v0.4.0 (10187 caracteres) e `push` com **1 arquivo atualizado** (`config/settings_data.json`), 332 inalterados, sem fork. Prévia: `https://nicaactive.lojavirtualnuvem.com.br/?theme_installation_id=15032884`. Conferência visual da prévia ainda pendente. Node 26 e 22 rodam o script.

## Reversão
Publicar de volta o tema anterior (o rebaixado continua na loja). Guardar o id antes de cada publicação.

## Cuidados
- Token só em variável/secret, nunca no repo. `theme/` e `~/.config/tiendanube-cli/` não vão para o Git.
- O push envia o arquivo inteiro: sempre fazer `pull` antes para não sobrescrever ajustes do editor.
- Limite de 3 temas por plano: apagar clones antigos ao terminar.
