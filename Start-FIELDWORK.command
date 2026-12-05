#!/bin/zsh
cd "$(dirname "$0")"
if [[ ! -d node_modules/liquidjs ]]; then
  npm install || exit 1
fi
printf '\nFIELDWORK local fixture: http://127.0.0.1:4173\nThis is not Shopify. Press Ctrl+C to stop.\n'
node tools/preview.mjs
