#!/usr/bin/env bash
# Zet de map site/ via SFTP in de map van de website (www) op de hosting.
# Er wordt nooit iets opgeruimd of gespiegeld: in www staat ook de map game van het spel,
# en die hoort bij een andere repo. Alleen de eigen bestanden worden geschreven.
#
#   upload.sh          uploaden
#   upload.sh kijken   alleen laten zien wat er in de map staat
#
# Nodig: SFTP_HOST, SFTP_USER, LFTP_PASSWORD, SFTP_DIR
set -euo pipefail
: "${SFTP_HOST:?}" "${SFTP_USER:?}" "${LFTP_PASSWORD:?}" "${SFTP_DIR:?}"

# fail-exit: stop bij de eerste fout, bijvoorbeeld als de map niet geopend kan worden.
start="set cmd:fail-exit yes
set sftp:auto-confirm yes
set net:max-retries 2
set net:timeout 20
open --env-password -u \"$SFTP_USER\" \"sftp://$SFTP_HOST\"
cd \"$SFTP_DIR\""

if [ "${1:-}" = "kijken" ]; then
  lftp <<EOF2
$start
cls -la
bye
EOF2
  exit
fi

if [ -e site/game ]; then
  echo "::error::Het pakket bevat 'game'. Dat is de map van het spel, dus de upload stopt."
  exit 1
fi

# Eerst de losse bestanden, dan pas de pagina (tijdelijke naam en daarna hernoemen),
# zodat bezoekers geen halve pagina te zien krijgen.
lftp <<EOF2
$start
mkdir -p -f assets || echo "De map assets bestaat al"
mput -O assets site/assets/*
put site/index.html -o index.html.uploading
rm -f index.html || echo "Er was nog geen index.html"
mv index.html.uploading index.html
put site/version.txt -o version.txt
cls -la
bye
EOF2
