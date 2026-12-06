<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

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
    return $db;
}
