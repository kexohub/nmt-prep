<?php
// Звіт: які теми і типи задач даються дітям найважче.
//   report.php?key=ПАРОЛЬ               — таблиці в браузері
//   report.php?key=ПАРОЛЬ&format=json   — те саме для аналізу програмою
//   report.php?key=ПАРОЛЬ&format=csv    — усі відповіді одним файлом (для Claude або Excel)
//   додатково &days=30 — лише останні 30 днів
declare(strict_types=1);

require_once __DIR__ . '/db.php';

header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

if (REPORT_KEY === 'ЗАМІНІТЬ-МЕНЕ' || strlen(REPORT_KEY) < 12) {
    http_response_code(503);
    header('Content-Type: text/plain; charset=utf-8');
    exit("Спершу задайте довгий пароль REPORT_KEY у config.php.\n");
}
$db = stats_db();
$keyOk = hash_equals(REPORT_KEY, (string) ($_GET['key'] ?? ''));
if (!rate_ok($db, 'badkey', $keyOk ? 0 : 1, LIMIT_BAD_KEYS_PER_HOUR)) {
    http_response_code(429);
    header('Content-Type: text/plain; charset=utf-8');
    exit("Забагато невдалих спроб. Спробуйте за годину.\n");
}
if (!$keyOk) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    exit("Невірний ключ.\n");
}

$days = max(0, (int) ($_GET['days'] ?? 0));
$since = $days > 0 ? (int) round((microtime(true) - $days * 86400) * 1000) : 0;
$format = $_GET['format'] ?? 'html';

if ($format === 'csv') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="nmt-stats-' . date('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w');
    fwrite($out, "\xEF\xBB\xBF"); // щоб Excel побачив українські літери
    $cols = ['received_at', 'device', 'mode', 'topic', 'proto', 'seed', 'ok', 'given', 'expected', 'ms', 'app'];
    fputcsv($out, $cols);
    $q = $db->prepare('SELECT ' . implode(',', $cols) . ' FROM events WHERE received_at >= ? ORDER BY id');
    $q->execute([$since]);
    while ($r = $q->fetch()) {
        $r['received_at'] = gmdate('Y-m-d H:i:s', intdiv((int) $r['received_at'], 1000));
        fputcsv($out, $r);
    }
    exit;
}

$total = $db->prepare('SELECT COUNT(*) n, COUNT(DISTINCT device) devices, COALESCE(AVG(ok),0) ok FROM events WHERE received_at >= ?');
$total->execute([$since]);
$total = $total->fetch();

$q = $db->prepare(
    'SELECT topic, COUNT(*) n, COUNT(DISTINCT device) devices, AVG(ok) ok
     FROM events WHERE received_at >= ? GROUP BY topic ORDER BY ok ASC, n DESC'
);
$q->execute([$since]);
$topics = $q->fetchAll();

// Типи задач: від найважчого. Медіанний час рахуємо простіше — середнім без задач довше 15 хв.
$q = $db->prepare(
    'SELECT topic, proto, COUNT(*) n, COUNT(DISTINCT device) devices, AVG(ok) ok,
            AVG(CASE WHEN ms BETWEEN 1 AND 900000 THEN ms END) avg_ms
     FROM events WHERE received_at >= ? GROUP BY topic, proto ORDER BY ok ASC, n DESC'
);
$q->execute([$since]);
$protos = $q->fetchAll();

// Найчастіші хибні відповіді в кожному типі (для однакових чисел задачі вони однакові лише в тестах з вибором).
$q = $db->prepare(
    'SELECT proto, given, expected, COUNT(*) c FROM events
     WHERE ok = 0 AND received_at >= ? AND given IS NOT NULL AND given <> ""
     GROUP BY proto, given, expected ORDER BY proto, c DESC'
);
$q->execute([$since]);
$wrong = [];
foreach ($q->fetchAll() as $r) {
    if (count($wrong[$r['proto']] ?? []) < 5) {
        $wrong[$r['proto']][] = $r;
    }
}

foreach ($protos as &$p) {
    $p['wrong'] = $wrong[$p['proto']] ?? [];
}
unset($p);

if ($format === 'json') {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['days' => $days ?: null, 'total' => $total, 'topics' => $topics, 'protos' => $protos], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

header('Content-Type: text/html; charset=utf-8');
$h = fn ($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');
$pct = fn ($x) => round((float) $x * 100) . ' %';
$key = urlencode((string) $_GET['key']);
?>
<!doctype html>
<html lang="uk">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Статистика НМТ</title>
<style>
  body { font: 15px/1.4 system-ui, sans-serif; margin: 1rem; color: #222; }
  table { border-collapse: collapse; margin: .5rem 0 1.5rem; }
  th, td { border: 1px solid #ddd; padding: .3rem .5rem; text-align: left; vertical-align: top; }
  th { background: #f4f4f4; }
  td.n { text-align: right; }
  .bad { color: #b00020; font-weight: 600; }
  small { color: #666; }
</style>
<h1>Статистика відповідей</h1>
<p>
  <?= $days ? "За останні $days дн." : 'За весь час' ?>:
  відповідей <b><?= (int) $total['n'] ?></b>, пристроїв <b><?= (int) $total['devices'] ?></b>,
  правильних <b><?= $pct($total['ok']) ?></b>.
  <br><small>
    <a href="?key=<?= $key ?>&days=7">7 днів</a> ·
    <a href="?key=<?= $key ?>&days=30">30 днів</a> ·
    <a href="?key=<?= $key ?>">весь час</a> ·
    <a href="?key=<?= $key ?>&format=csv<?= $days ? "&days=$days" : '' ?>">завантажити CSV</a> ·
    <a href="?key=<?= $key ?>&format=json<?= $days ? "&days=$days" : '' ?>">JSON</a>
  </small>
</p>

<h2>Теми (найважчі зверху)</h2>
<table>
  <tr><th>Тема</th><th>Відповідей</th><th>Пристроїв</th><th>Правильно</th></tr>
  <?php foreach ($topics as $t): ?>
    <tr>
      <td><?= $h($t['topic']) ?></td>
      <td class="n"><?= (int) $t['n'] ?></td>
      <td class="n"><?= (int) $t['devices'] ?></td>
      <td class="n <?= $t['ok'] < 0.5 ? 'bad' : '' ?>"><?= $pct($t['ok']) ?></td>
    </tr>
  <?php endforeach ?>
</table>

<h2>Типи задач (найважчі зверху)</h2>
<table>
  <tr><th>Тема</th><th>Тип задачі</th><th>Відповідей</th><th>Правильно</th><th>Сер. час</th><th>Часті хибні відповіді</th></tr>
  <?php foreach ($protos as $p): ?>
    <tr>
      <td><?= $h($p['topic']) ?></td>
      <td><?= $h($p['proto']) ?></td>
      <td class="n"><?= (int) $p['n'] ?></td>
      <td class="n <?= $p['ok'] < 0.5 ? 'bad' : '' ?>"><?= $pct($p['ok']) ?></td>
      <td class="n"><?= $p['avg_ms'] ? round($p['avg_ms'] / 1000) . ' с' : '—' ?></td>
      <td><?php foreach ($p['wrong'] as $w): ?>
        <?= $h($w['given']) ?> <small>(правильно <?= $h($w['expected']) ?>) × <?= (int) $w['c'] ?></small><br>
      <?php endforeach ?></td>
    </tr>
  <?php endforeach ?>
</table>
</html>
