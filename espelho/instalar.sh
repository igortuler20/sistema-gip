#!/usr/bin/env bash
# Instala o espelho do banco do Sistema GIP numa VPS Linux (Ubuntu/Debian).
# Uso (como root):  curl -fsSL https://raw.githubusercontent.com/igortuler20/sistema-gip/main/espelho/instalar.sh | bash
# Rodar de novo atualiza o programa e mantém os dados e a chave.
set -euo pipefail
DEST=/opt/espelho-gip
[ "$(id -u)" = 0 ] || { echo "Rode como root (ou com sudo)."; exit 1; }

echo "==> Verificando o Node.js (precisa da versão 22.13 ou mais nova)"
precisa_node=1
if command -v node >/dev/null; then
  node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=13)?0:1)' && precisa_node=0
fi
if [ $precisa_node = 1 ]; then
  apt-get update -qq && apt-get install -y -qq curl ca-certificates git >/dev/null
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
command -v git >/dev/null || apt-get install -y -qq git >/dev/null
echo "    Node $(node -v)"

echo "==> Baixando o programa"
TMP=$(mktemp -d); git clone -q --depth 1 https://github.com/igortuler20/sistema-gip "$TMP/repo"
id espelho >/dev/null 2>&1 || useradd --system --home "$DEST" --shell /usr/sbin/nologin espelho
mkdir -p "$DEST/dados"
cp "$TMP"/repo/espelho/{espelho.mjs,armazem.mjs,consultar.mjs,package.json,LEIAME.md} "$DEST/"
rm -rf "$TMP"
cd "$DEST" && npm install --omit=dev --no-audit --no-fund --loglevel=error
chown -R espelho:espelho "$DEST"; chmod 750 "$DEST" "$DEST/dados"

echo "==> Configurando o serviço (liga sozinho e reinicia se cair)"
cat > /etc/systemd/system/espelho-gip.service <<UNIT
[Unit]
Description=Espelho do banco do Sistema GIP (Firestore -> SQLite)
After=network-online.target
Wants=network-online.target
[Service]
User=espelho
WorkingDirectory=$DEST
Environment=TZ=America/Sao_Paulo
ExecStart=$(command -v node) --no-warnings $DEST/espelho.mjs
Restart=always
RestartSec=15
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=$DEST/dados
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable -q espelho-gip

if [ ! -f "$DEST/chave.json" ]; then
  echo
  echo "Falta a chave de acesso (só leitura). Coloque o arquivo em $DEST/chave.json e rode:"
  echo "    chown espelho:espelho $DEST/chave.json && chmod 400 $DEST/chave.json && systemctl restart espelho-gip"
else
  chown espelho:espelho "$DEST/chave.json"; chmod 400 "$DEST/chave.json"
  systemctl restart espelho-gip
  sleep 8; journalctl -u espelho-gip -n 25 --no-pager -o cat
fi
echo
echo "Pronto. Comandos úteis:"
echo "  journalctl -u espelho-gip -f                     (acompanhar o espelho)"
echo "  cd $DEST && sudo -u espelho node --no-warnings consultar.mjs   (resumo do banco copiado)"
