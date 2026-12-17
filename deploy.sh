#!/bin/bash
# Publica o site e as regras no Firebase (rodar no Cloud Shell, dentro da pasta do repositório)
set -e
mkdir -p public && cp index.html logo-gip.png public/
firebase deploy --only hosting,firestore:rules --project sistema-gip --non-interactive
