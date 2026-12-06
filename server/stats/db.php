<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

// Обмеження від сміття й зловживань. Можна перевизначити в config.php.
defined('LIMIT_EVENTS_PER_HOUR') || define('LIMIT_EVENTS_PER_HOUR', 5000);   // відповідей з одного IP за годину
defined('LIMIT_REQUESTS_PER_HOUR') || define('LIMIT_REQUESTS_PER_HOUR', 2000); // запитів з одного IP за годину
defined('LIMIT_BAD_KEYS_PER_HOUR') || define('LIMIT_BAD_KEYS_PER_HOUR', 10);  // невдалих спроб пароля звіту
defined('MAX_DB_MB') || define('MAX_DB_MB', 500);                             // більше база не росте

header_remove('X-Powered-By');

/** Відкриває базу SQLite і створює таблицю, якщо її ще немає. */
function stats_db(): PDO
{
    if (!is_dir(DATA_DIR)) {
        mkdir(DATA_DIR, 0750, true);
    }
    $db = new PDO('sqlite:' . DATA_DIR . '/stats.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $db->exec('PRAGMA journal_mode = WAL');
    $db->exec('PRAGMA busy_timeout = 5000');
    $db->exec(<<<SQL
        CREATE TABLE IF NOT EXISTS events (
            id          INTEGER PRIMARY KEY,
            eid         TEXT NOT NULL UNIQUE,   -- випадковий id події: повторне надсилання не задвоює
            received_at INTEGER NOT NULL,       -- час сервера, мс
            client_ts   INTEGER,                -- час на пристрої, мс
            device      TEXT NOT NULL,          -- випадковий анонімний id браузера
            mode        TEXT NOT NULL,          -- practice | exam
            topic       TEXT NOT NULL,
            proto       TEXT NOT NULL,          -- тип задачі (прототип)
            seed        INTEGER,                -- числа задачі можна відтворити з seed
            ok          INTEGER NOT NULL,       -- 1 правильно, 0 ні
            given       TEXT,                   -- що відповіла дитина
            expected    TEXT,                   -- правильна відповідь
            ms          INTEGER,                -- скільки думала над задачею
            app         TEXT                    -- версія сайту
        )
        SQL);
    $db->exec('CREATE INDEX IF NOT EXISTS events_topic ON events(topic)');
    $db->exec('CREATE INDEX IF NOT EXISTS events_proto ON events(proto)');
    // Лічильники для обмежень. Сам IP не зберігаємо — лише його хеш із секретом, і лише на годину.
    $db->exec('CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, hour INTEGER NOT NULL, n INTEGER NOT NULL)');
    return $db;
}

/**
 * Додає $add до лічильника «$kind з цього IP за поточну годину» і каже, чи ще в межах $limit.
 */
function rate_ok(PDO $db, string $kind, int $add, int $limit): bool
{
    $hour = intdiv(time(), 3600);
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    $k = hash('sha256', $kind . '|' . $ip . '|' . $hour . '|' . REPORT_KEY);
    if (random_int(1, 50) === 1) {
        $db->prepare('DELETE FROM rate WHERE hour < ?')->execute([$hour]);
    }
    $db->prepare('INSERT INTO rate (k, hour, n) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET n = n + excluded.n')
        ->execute([$k, $hour, $add]);
    $q = $db->prepare('SELECT n FROM rate WHERE k = ?');
    $q->execute([$k]);
    return (int) $q->fetchColumn() <= $limit;
}

/** Розмір бази в МБ (разом із журналом WAL). */
function db_size_mb(): float
{
    $size = 0;
    foreach (['', '-wal'] as $suffix) {
        $f = DATA_DIR . '/stats.sqlite' . $suffix;
        if (is_file($f)) {
            $size += filesize($f);
        }
    }
    return $size / 1048576;
}
