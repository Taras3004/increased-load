<?php

$logDir = __DIR__ . '/logs/';
$logFile = $logDir . 'server_log.txt';

if (!file_exists($logDir)) {
    mkdir($logDir, 0777, true);
}

$data = json_decode(file_get_contents('php://input'), true);

if ($data) {
    date_default_timezone_set('Europe/Kyiv');
    
    $eventNumber = $data['id'];
    $localTime = $data['localTime'];
    $message = $data['message'];
    
    $serverTime = date('Y-m-d H:i:s') . '.' . substr(microtime(), 2, 3);
    
    $logLine = "[Event: $eventNumber] [Server Time: $serverTime] [Local Time: $localTime] $message" . PHP_EOL;

    if (file_put_contents($logFile, $logLine, FILE_APPEND | LOCK_EX)) {
        echo json_encode(['status' => 'success']);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Error writing log.']);
    }
} else {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'No data.']);
}