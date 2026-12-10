#!/usr/bin/env bash
# Gera o pacote para o Firefox Add-ons e o userscript do Violentmonkey.
# Uso: ./scripts/empacotar.sh   (saída em dist/)
set -euo pipefail
cd "$(dirname "$0")/.."
versao=$(python3 -c 'import json;print(json.load(open("manifest.json"))["version"])')
mkdir -p dist
rm -f "dist/filtro-de-pais-twostrangers-$versao.zip"
if command -v zip >/dev/null; then
  zip -qr "dist/filtro-de-pais-twostrangers-$versao.zip" manifest.json filtro.js _locales icons/*.png
else
  bsdtar --format zip -cf "dist/filtro-de-pais-twostrangers-$versao.zip" manifest.json filtro.js _locales icons/*.png
fi
# userscript = cabeçalho + o mesmo filtro.js
sed -n '1,/==\/UserScript==/p' filtro-pais-twostrangers.user.js | sed "s/^\/\/ @version .*/\/\/ @version      $versao/" > dist/cabecalho.tmp
cat dist/cabecalho.tmp filtro.js > filtro-pais-twostrangers.user.js && rm dist/cabecalho.tmp
echo "Pronto: dist/filtro-de-pais-twostrangers-$versao.zip e filtro-pais-twostrangers.user.js ($versao)"
echo "Para validar: npx web-ext lint --source-dir . --ignore-files 'dist/*' 'loja/*' 'scripts/*' '*.md' '*.user.js'"
