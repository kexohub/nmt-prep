<?php
// Приймає анонімні відповіді дітей із сайту і складає їх у базу.
// Сайт надсилає POST з тілом {"events":[...]} (Content-Type: text/plain, щоб браузер не робив зайвий запит).
declare(strict_types=1);

require_once __DIR__ . '/db.php';

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = in_array($origin, ALLOWED_ORIGINS, true);
if ($allowed) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Max-Age: 86400');
}
header('Content-Type: application/json; charset=utf-8');

function reply(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($method === 'GET') {
    reply(200, ['ok' => true, 'service' => 'nmt-prep stats']); // перевірка, що сервер живий
}
if ($method !== 'POST') {
    reply(405, ['ok' => false, 'error' => 'method']);
}
if (!$allowed) {
    reply(403, ['ok' => false, 'error' => 'origin']);
}

$raw = file_get_contents('php://input', false, null, 0, 256 * 1024);
$data = json_decode((string) $raw, true);
$events = is_array($data) ? ($data['events'] ?? null) : null;
if (!is_array($events) || ($events !== [] && array_keys($events) !== range(0, count($events) - 1)) || count($events) > 200) {
    reply(400, ['ok' => false, 'error' => 'format']);
}

/** Короткий текст без керівних символів. */
function str_field($v, int $max): ?string
{
    if (!is_string($v) && !is_int($v) && !is_float($v)) {
        return null;
    }
    $s = preg_replace('/[\x00-\x1F\x7F]/u', ' ', (string) $v);
    return $s === null ? null : mb_substr(trim($s), 0, $max);
}

function int_field($v, int $min, int $max): ?int
{
    if (!is_int($v) && !is_float($v)) {
        return null;
    }
    $i = (int) $v;
    return $i < $min || $i > $max ? null : $i;
}

$id = '/^[A-Za-z0-9_.:-]{1,64}$/';
$now = (int) round(microtime(true) * 1000);
$db = stats_db();
if (!rate_ok($db, 'req', 1, LIMIT_REQUESTS_PER_HOUR) || !rate_ok($db, 'ev', count($events), LIMIT_EVENTS_PER_HOUR)) {
    header('Retry-After: 3600');
    reply(429, ['ok' => false, 'error' => 'rate']);
}
if (db_size_mb() > MAX_DB_MB) {
    reply(507, ['ok' => false, 'error' => 'full']);
}
$ins = $db->prepare(
    'INSERT OR IGNORE INTO events (eid, received_at, client_ts, device, mode, topic, proto, seed, ok, given, expected, ms, app)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
);

$saved = 0;
$skipped = 0;
$db->beginTransaction();
foreach ($events as $e) {
    if (!is_array($e)) {
        $skipped++;
        continue;
    }
    $eid = str_field($e['eid'] ?? null, 64);
    $device = str_field($e['device'] ?? null, 64);
    $topic = str_field($e['topic'] ?? null, 64);
    $proto = str_field($e['proto'] ?? null, 64);
    $mode = $e['mode'] ?? null;
    if (
        $eid === null || !preg_match($id, $eid) ||
        $device === null || !preg_match($id, $device) ||
        $topic === null || !preg_match($id, $topic) ||
        $proto === null || !preg_match($id, $proto) ||
        !in_array($mode, ['practice', 'exam'], true) ||
        !is_bool($e['ok'] ?? null)
    ) {
        $skipped++;
        continue;
    }
    $ins->execute([
        $eid,
        $now,
        int_field($e['ts'] ?? null, 0, PHP_INT_MAX),
        $device,
        $mode,
        $topic,
        $proto,
        int_field($e['seed'] ?? null, PHP_INT_MIN, PHP_INT_MAX),
        $e['ok'] ? 1 : 0,
        str_field($e['given'] ?? null, 200),
        str_field($e['expected'] ?? null, 200),
        int_field($e['ms'] ?? null, 0, 24 * 3600 * 1000),
        str_field($e['v'] ?? null, 32),
    ]);
    $saved += $ins->rowCount();
}
$db->commit();

reply(200, ['ok' => true, 'saved' => $saved, 'skipped' => $skipped]);
