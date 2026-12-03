<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/auth-github/bootstrap.php';
require_once dirname(__DIR__) . '/lib/ecs.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    authJson(405, ['ok' => false, 'error' => 'method_not_allowed']);
}
authRequireUser();

try {
    $result = pbAlibabaDescribeInstances();
    $items = is_array($result['instances']) ? $result['instances'] : [];
    $safe = [];
    foreach ($items as $item) {
        if (!is_array($item)) continue;
        $safe[] = [
            'id' => $item['InstanceId'] ?? null,
            'name' => $item['InstanceName'] ?? null,
            'status' => $item['Status'] ?? null,
            'region' => $item['RegionId'] ?? $result['region'],
            'zone' => $item['ZoneId'] ?? null,
            'publicIp' => $item['PublicIpAddress']['IpAddress'][0] ?? null,
            'privateIp' => $item['VpcAttributes']['PrivateIpAddress']['IpAddress'][0] ?? null,
            'cpu' => $item['Cpu'] ?? null,
            'memoryMb' => $item['Memory'] ?? null,
        ];
    }
    authJson(200, [
        'ok' => true,
        'provider' => 'Alibaba Cloud ECS',
        'authenticatedVia' => 'GitHub session',
        'region' => $result['region'],
        'readOnly' => true,
        'count' => count($safe),
        'instances' => $safe,
    ]);
} catch (Throwable $error) {
    error_log('[planetbintang-alibaba-session] ' . $error->getMessage());
    authJson(502, ['ok' => false, 'error' => 'provider_request_failed']);
}
