#!/usr/bin/env bash
# Gera o pacote para o Firefox, o pacote para Chrome/Edge/Brave/Opera e o userscript do Violentmonkey.
# Uso: ./scripts/empacotar.sh   (saída em dist/)
set -euo pipefail
cd "$(dirname "$0")/.."
versao=$(python3 -c 'import json;print(json.load(open("manifest.json"))["version"])')
compactar() { # compactar <arquivo.zip> <itens...>  (roda dentro da pasta atual)
  local saida=$1; shift
  if command -v zip >/dev/null; then zip -qr "$saida" "$@"; else bsdtar --format zip -cf "$saida" "$@"; fi
}
mkdir -p dist

# 1) Firefox: arquivos soltos na raiz do zip (é o que a loja e o about:debugging esperam)
ff="dist/filtro-de-pais-twostrangers-$versao-firefox.zip"
rm -f "$ff"
compactar "$ff" manifest.json filtro.js _locales icons/*.png

# 2) Chrome/Edge/Brave/Opera: mesmo código numa pasta, sem as chaves que só o Firefox entende
pasta=filtro-de-pais-twostrangers
cr="filtro-de-pais-twostrangers-$versao-chrome.zip"
rm -rf "dist/$pasta" "dist/$cr"
mkdir -p "dist/$pasta/icons"
cp -r filtro.js _locales "dist/$pasta/"
cp icons/*.png "dist/$pasta/icons/"
python3 -c 'import json,sys;m=json.load(open("manifest.json"));m.pop("browser_specific_settings",None);json.dump(m,open(sys.argv[1],"w"),indent=2,ensure_ascii=False)' "dist/$pasta/manifest.json"
(cd dist && compactar "$cr" "$pasta")
rm -rf "dist/$pasta"

# 3) userscript = cabeçalho + o mesmo filtro.js
sed -n '1,/==\/UserScript==/p' filtro-pais-twostrangers.user.js | sed "s/^\/\/ @version .*/\/\/ @version      $versao/" > dist/cabecalho.tmp
cat dist/cabecalho.tmp filtro.js > filtro-pais-twostrangers.user.js && rm dist/cabecalho.tmp

echo "Pronto ($versao):"
echo "  $ff"
echo "  dist/$cr"
echo "  filtro-pais-twostrangers.user.js"
echo "Para validar: npx web-ext lint --source-dir . --ignore-files 'dist/*' 'loja/*' 'scripts/*' '*.md' '*.user.js'"
