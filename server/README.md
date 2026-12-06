# Статистика відповідей дітей

Сайт надсилає сюди анонімні відповіді: тема, тип задачі, правильно чи ні, що саме відповіла дитина і скільки думала.
Імен, пошти, IP та інших особистих даних немає, лише випадковий id браузера.
Якщо сервер не працює, сайт працює як звичайно, а відповіді чекають у черзі на пристрої.

Потрібно: хостинг з **PHP 7.4+** (з SQLite, він майже завжди увімкнений) і **HTTPS** (сайт на https, тож і сервер має бути на https).

## Як встановити на звичайний хостинг (Apache, cPanel, ISPmanager тощо)

1. Відкрийте `stats/config.php` і замініть `ЗАМІНІТЬ-МЕНЕ` на довгий пароль (20+ символів, лише латиниця й цифри).
2. Через файловий менеджер хостингу або FTP скопіюйте всю папку `stats` (разом з прихованими файлами `.htaccess`) у корінь сайту, наприклад `public_html/stats`.
3. Відкрийте в браузері `https://ваш-домен/stats/collect.php`. Має показати `{"ok":true,"service":"nmt-prep stats"}`.
4. Відкрийте `https://ваш-домен/stats/data/stats.sqlite`. Має бути **помилка 403** (база закрита від інтернету). Якщо файл скачується, напишіть, налаштуємо.
5. На GitHub: репозиторій → Settings → Secrets and variables → Actions → вкладка Variables → New repository variable.
   Name: `STATS_URL`, Value: `https://ваш-домен/stats/collect.php`.
   Потім Actions → «Тести і публікація на GitHub Pages» → Run workflow. Після цього сайт почне надсилати відповіді.

## Захист

- З одного IP за годину приймається не більше 2000 запитів і 5000 відповідей; далі сервер відповідає 429, а сайт просто надішле пізніше.
- Після 10 невдалих спроб пароля звіту з одного IP звіт закривається для нього на годину.
- База не росте понад 500 МБ. Усі межі можна змінити в config.php (LIMIT_EVENTS_PER_HOUR, LIMIT_REQUESTS_PER_HOUR, LIMIT_BAD_KEYS_PER_HOUR, MAX_DB_MB).
- Самі IP не зберігаються: лише хеш із секретом, і лише на годину.

## Як дивитися статистику

- `https://ваш-домен/stats/report.php?key=ПАРОЛЬ` — таблиці: найважчі теми і типи задач, часті хибні відповіді.
- `...&days=30` — лише за останні 30 днів.
- `...&format=csv` — усі відповіді файлом. Його можна дати Claude для аналізу: де додати пояснення і приклади.

## Власний VPS з Ubuntu/Debian (найпростіше)

```bash
curl -fsSLO https://raw.githubusercontent.com/kexohub/nmt-prep/main/server/install-vps.sh
sudo bash install-vps.sh
```

Скрипт поставить PHP і Caddy (сам отримує HTTPS), покладе код у `/opt/stats_math_project`, придумає пароль
і в кінці надрукує адресу для `STATS_URL` і посилання на звіт. Без власного домену використовує безкоштовне
ім'я `IP-з-рисками.sslip.io`. Якщо порти 80/443 уже зайняті іншою програмою, він нічого не змінює і зупиняється.

## Якщо на VPS уже стоїть nginx

```bash
sudo apt install php-fpm php-sqlite3 php-mbstring
```

Покладіть папку `stats` у корінь сайту і закрийте базу й налаштування в конфігу nginx:

```nginx
location ~ ^/stats/(data/|config\.php|db\.php) { deny all; }
location ~ \.php$ { include snippets/fastcgi-php.conf; fastcgi_pass unix:/run/php/php-fpm.sock; }
```

Папка `stats/data` має бути доступна на запис користувачу PHP (`sudo chown www-data stats/data`).
HTTPS безкоштовно: `sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx`.
