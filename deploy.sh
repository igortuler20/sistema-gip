#!/bin/bash
# Publica o site e as regras no Firebase (rodar no Cloud Shell, dentro da pasta do repositório)
set -e
mkdir -p public && cp index.html logo-gip.png logo-gip-256.png logo-cot.png public/
# carimba a versão (data e commit) que aparece no painel de Saúde
sed -i "s/__VERSAO__/$(TZ=America/Sao_Paulo date +%Y-%m-%d)-$(git rev-parse --short HEAD)/g" public/index.html
[ -d videos ] && mkdir -p public/videos && cp videos/* public/videos/ || true
firebase deploy --only hosting,firestore:rules --project sistema-gip --non-interactive
