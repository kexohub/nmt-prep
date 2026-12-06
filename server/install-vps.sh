#!/usr/bin/env bash
# Ставить сервер статистики на власний VPS з Ubuntu або Debian.
# PHP рахує, Caddy сам отримує й поновлює HTTPS-сертифікат.
#
#   curl -fsSLO https://raw.githubusercontent.com/kexohub/nmt-prep/main/server/install-vps.sh
#   sudo bash install-vps.sh
#
# Повторний запуск оновлює код і нічого не ламає: пароль і база лишаються.
# Необов'язково: DOMAIN=stats.example.com (свій домен, який уже вказує на цей сервер),
# DIR=/opt/stats_math_project (куди ставити), BRANCH=main (з якої гілки брати код).
set -euo pipefail

DIR=${DIR:-/opt/stats_math_project}
BRANCH=${BRANCH:-main}
REPO=https://github.com/kexohub/nmt-prep

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
die() { printf '\n\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || die "Запустіть через sudo: sudo bash $0"
. /etc/os-release
case "${ID:-}" in ubuntu | debian) ;; *) die "Скрипт для Ubuntu або Debian, а тут ${PRETTY_NAME:-невідома система}. Надішліть це Claude." ;; esac

say "1/6 Перевіряю, чи вільні порти 80 і 443"
busy=$(ss -Hltnp '( sport = :80 or sport = :443 )' | grep -v '"caddy"' || true)
if [ -n "$busy" ]; then
  echo "$busy"
  die "Порти 80/443 уже зайняті іншою програмою (вище). Нічого не змінено. Надішліть цей вивід Claude."
fi

say "2/6 Ставлю PHP і Caddy"
had_caddy=0
dpkg -s caddy >/dev/null 2>&1 && had_caddy=1
apt-get update -q
DEBIAN_FRONTEND=noninteractive apt-get install -y -q php-fpm php-sqlite3 php-mbstring caddy git curl openssl ca-certificates

php -r 'exit(PHP_VERSION_ID >= 70400 ? 0 : 1);' || die "Потрібен PHP 7.4 або новіший, а тут $(php -r 'echo PHP_VERSION;'). Надішліть це Claude."

say "3/6 Беру код з GitHub (гілка $BRANCH)"
mkdir -p "$DIR"
if [ -d "$DIR/repo/.git" ]; then
  git -C "$DIR/repo" fetch -q --depth 1 origin "$BRANCH"
  git -C "$DIR/repo" checkout -q -f FETCH_HEAD
else
  git clone -q --depth 1 -b "$BRANCH" "$REPO" "$DIR/repo"
fi

mkdir -p "$DIR/stats/data"
for f in collect.php db.php report.php; do
  install -m 644 "$DIR/repo/server/stats/$f" "$DIR/stats/$f"
done
if [ ! -f "$DIR/stats/config.php" ]; then
  KEY=$(openssl rand -hex 16)
  sed "s/'ЗАМІНІТЬ-МЕНЕ'/'$KEY'/" "$DIR/repo/server/stats/config.php" >"$DIR/stats/config.php"
fi
chown root:www-data "$DIR/stats/config.php"
chmod 640 "$DIR/stats/config.php"
chown www-data:www-data "$DIR/stats/data"
chmod 750 "$DIR/stats/data"

say "4/6 Визначаю адресу"
if [ -z "${DOMAIN:-}" ]; then
  IP=$(curl -4 -fsS --max-time 10 https://api.ipify.org || true)
  [[ "$IP" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]] || die "Не вдалося дізнатися IP сервера. Запустіть так: sudo DOMAIN=ваш.домен bash $0"
  DOMAIN="${IP//./-}.sslip.io" # безкоштовне ім'я, яке завжди вказує на цей IP
fi
echo "Адреса: https://$DOMAIN"

SOCK=/run/php/php-fpm.sock
[ -S "$SOCK" ] || SOCK=$(ls /run/php/php*-fpm.sock 2>/dev/null | head -1)
[ -n "$SOCK" ] && [ -S "$SOCK" ] || die "Не знайшов PHP-FPM (/run/php/*.sock). Надішліть це Claude."

say "5/6 Налаштовую Caddy (HTTPS)"
cat >/etc/caddy/stats-nmt.caddy <<EOF
# Сервер статистики nmt-prep (створено install-vps.sh)
$DOMAIN {
	request_body {
		max_size 300KB
	}
	header {
		X-Content-Type-Options nosniff
		Referrer-Policy no-referrer
		X-Frame-Options DENY
		-Server
		-X-Powered-By
	}
	@app path /stats/collect.php /stats/report.php
	handle @app {
		root * $DIR
		php_fastcgi unix/$SOCK
	}
	respond 404
}
EOF
if [ "$had_caddy" = 0 ]; then
  # Caddy щойно поставлено: замінюємо його приклад конфігурації.
  printf 'import /etc/caddy/stats-nmt.caddy\n' >/etc/caddy/Caddyfile
elif ! grep -q 'stats-nmt.caddy' /etc/caddy/Caddyfile; then
  # Caddy уже був: лише додаємо наш сайт, решту не чіпаємо.
  printf '\nimport /etc/caddy/stats-nmt.caddy\n' >>/etc/caddy/Caddyfile
fi
usermod -aG www-data caddy # щоб Caddy міг говорити з PHP
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
if command -v ufw >/dev/null && ufw status | grep -q 'Status: active'; then
  ufw allow 80/tcp >/dev/null
  ufw allow 443/tcp >/dev/null
fi
FPM=$(systemctl list-unit-files 'php*-fpm.service' --no-legend | awk '{print $1}' | sort -V | tail -1)
[ -n "$FPM" ] && systemctl enable -q --now "$FPM"
systemctl restart caddy

say "6/6 Перевіряю (сертифікат може отримуватися до хвилини)"
ok=0
for _ in $(seq 1 30); do
  if curl -fsS --max-time 5 "https://$DOMAIN/stats/collect.php" | grep -q '"ok":true'; then ok=1; break; fi
  sleep 3
done
KEY=$(sed -n "s/^const REPORT_KEY = '\(.*\)';/\1/p" "$DIR/stats/config.php")
if [ "$ok" = 1 ]; then
  say "Готово!"
  echo "Адреса для сайту (STATS_URL):  https://$DOMAIN/stats/collect.php"
  echo "Звіт (тримайте в секреті):     https://$DOMAIN/stats/report.php?key=$KEY"
else
  echo "Сервер не відповів по HTTPS. Останні записи Caddy:"
  journalctl -u caddy -n 20 --no-pager || true
  die "Надішліть цей вивід Claude."
fi
