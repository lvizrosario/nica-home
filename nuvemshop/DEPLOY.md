# Fluxo de aplicação na Nuvemshop (CLI)

O CSS da NICA vive no campo `css_code` de `config/settings_data.json` do tema (o mesmo "Edição avançada de CSS" do editor). Esse arquivo pode ser enviado pela CLI sem `theme fork`. Nada aqui publica o tema: `theme publish` é sempre manual.

Tema de teste: **NICA staging** (id 15032884, clone do Ipanema). Produção: Ipanema (id 14534885). Nunca use `--published` nem o id de produção em `push`.

## Passo a passo (na pasta `theme/`, ignorada pelo Git)
1. `nuvemshop theme pull --theme-id 15032884` traz o estado atual, inclusive ajustes feitos no editor.
2. `node ../tools/nuvemshop-css.mjs --release vX.Y.Z --settings config/settings_data.json` troca só o `css_code`.
3. `git diff` não se aplica (pasta fora do Git); confira com `--check` e olhe o tamanho do arquivo.
4. `nuvemshop theme push --theme-id 15032884` e depois `nuvemshop theme preview --theme-id 15032884`.
5. Validar a prévia (1440, 390, 320 px). Só então publicar: `nuvemshop theme publish --theme-id 15032884` com aprovação do Luiz, registrando em `PUBLICACOES.md`.

## Reversão
Publicar de volta o tema anterior (o rebaixado continua na loja). Guardar o id antes de cada publicação.

## Cuidados
- Token só em variável/secret, nunca no repo. `theme/` e `~/.config/tiendanube-cli/` não vão para o Git.
- O push envia o arquivo inteiro: sempre fazer `pull` antes para não sobrescrever ajustes do editor.
- Limite de 3 temas por plano: apagar clones antigos ao terminar.
