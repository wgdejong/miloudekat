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

# Staat er al een .htaccess die niet van ons is, dan blijft die staan en stopt de upload.
namen=$(lftp <<EOF2
$start
cls -1a
bye
EOF2
)
if grep -qx '\.htaccess' <<<"$namen"; then
  rm -f oud.htaccess
  lftp <<EOF2
$start
get .htaccess -o oud.htaccess
bye
EOF2
  if ! grep -q '^# website-miloudekat:' oud.htaccess; then
    echo "::error::In $SFTP_DIR staat een .htaccess die niet van de website is. Die wordt niet overschreven, dus de upload stopt."
    exit 1
  fi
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
put site/robots.txt -o robots.txt
put site/sitemap.xml -o sitemap.xml
put site/version.txt -o version.txt
put site/.htaccess -o htaccess.uploading
rm -f .htaccess || echo "Er was nog geen .htaccess"
mv htaccess.uploading .htaccess
cls -la
bye
EOF2
