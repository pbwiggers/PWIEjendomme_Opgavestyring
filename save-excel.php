<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Kun POST er tilladt']);
    exit;
}

$data = file_get_contents('php://input');
if (!$data || strlen($data) < 100) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Ingen eller ugyldig Excel-data modtaget']);
    exit;
}

// Tjek at det er en gyldig .xlsx (ZIP-header: PK)
if (substr($data, 0, 2) !== 'PK') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Filen er ikke et gyldigt .xlsx-arkiv']);
    exit;
}

$target = __DIR__ . '/Opgaver_PWI_Ejendomme.xlsx';

// Gemmer en hurtig sikkerhedskopi før overskrivning
if (file_exists($target)) {
    @copy($target, __DIR__ . '/Opgaver_PWI_Ejendomme.backup.xlsx');
}

if (file_put_contents($target, $data, LOCK_EX) !== false) {
    echo json_encode(['ok' => true, 'bytes' => strlen($data)]);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Kunne ikke skrive til filen – tjek skriverettigheder på mappen']);
}