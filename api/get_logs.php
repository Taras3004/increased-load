<?php

header('Content-Type: application/json');
$logFile = __DIR__ . '/logs/server_log.txt';

$logData = "";

if (file_exists($logFile)) {
    $logData = file_get_contents($logFile);
    file_put_contents($logFile, ''); 
}

echo json_encode(['logs' => $logData]);