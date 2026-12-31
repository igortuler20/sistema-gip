#!/bin/bash
# Publica o site e as regras no Firebase (rodar no Cloud Shell, dentro da pasta do repositório)
set -e
mkdir -p public && cp index.html recomendacao.html certificado-medalha.html edital-cot.html edital-core.html curso-penal.html logo-gip.png logo-cot.png logo-core.png public/ && mkdir -p public/fonts public/img && cp fonts/*.woff public/fonts/ && cp img/* public/img/
# endereço do Worker do painel de recomendação (não é segredo)
[ -s recomendacao/api-url.txt ] && sed -i "s#__API_RECOMENDACAO__#$(tr -d ' \n' < recomendacao/api-url.txt)#" public/recomendacao.html
# carimba a versão (data e commit) que aparece no painel de Saúde
sed -i "s/__VERSAO__/$(TZ=America/Sao_Paulo date +%Y-%m-%d)-$(git rev-parse --short HEAD)/g" public/index.html
[ -d videos ] && mkdir -p public/videos && cp videos/* public/videos/ || true
firebase deploy --only hosting,firestore:rules --project sistema-gip --non-interactive
