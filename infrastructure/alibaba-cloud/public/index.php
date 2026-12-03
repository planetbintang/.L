<?php
declare(strict_types=1);

/**
 * PLANETBINTANG Alibaba Cloud connector.
 * Read-only ECS inventory endpoint. Credentials are loaded only from server env.
 * This file belongs on the PHP VPS backend, NOT GitHub Pages.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$allowedOrigin = getenv('CORS_ALLOWED_ORIGIN') ?: '';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $allowedOrigin !== '' && hash_equals($allowedOrigin, $origin)) {
    header('Access-Control-Allow-Origin: ' . $allowedOrigin);
    header('Vary: Origin');
    header('Access-Control-Allow-Headers: Authorization, Content-Type');
    header('Access-Control-Allow-Methods: GET, OPTIONS');
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method_not_allowed']);
    exit;
}

function respond(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

$expectedToken = getenv('PLANETBINTANG_API_TOKEN') ?: '';
$authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if ($expectedToken === '' || !preg_match('/^Bearer\s+(.+)$/i', $authorization, $matches)
    || !hash_equals($expectedToken, trim($matches[1]))) {
    respond(401, ['ok' => false, 'error' => 'unauthorized']);
}

$accessKeyId = getenv('ALIBABA_ACCESS_KEY_ID') ?: '';
$accessKeySecret = getenv('ALIBABA_ACCESS_KEY_SECRET') ?: '';
$region = getenv('ALIBABA_REGION') ?: 'ap-southeast-5';
if ($accessKeyId === '' || $accessKeySecret === '') {
    respond(503, ['ok' => false, 'error' => 'alibaba_credentials_not_configured']);
}
if (!preg_match('/^[a-z0-9-]+$/', $region)) {
    respond(500, ['ok' => false, 'error' => 'invalid_region_configuration']);
}

function percentEncode(string $value): string {
    return str_replace('%7E', '~', rawurlencode($value));
}

function alibabaRpcGet(string $accessKeyId, string $secret, string $region): array {
    $params = [
        'AccessKeyId' => $accessKeyId,
        'Action' => 'DescribeInstances',
        'Format' => 'JSON',
        'RegionId' => $region,
        'SignatureMethod' => 'HMAC-SHA1',
        'SignatureNonce' => bin2hex(random_bytes(16)),
        'SignatureVersion' => '1.0',
        'Timestamp' => gmdate('Y-m-d\TH:i:s\Z'),
        'Version' => '2014-05-26',
        'PageNumber' => '1',
        'PageSize' => '100',
    ];
    ksort($params, SORT_STRING);
    $pairs = [];
    foreach ($params as $key => $value) {
        $pairs[] = percentEncode((string)$key) . '=' . percentEncode((string)$value);
    }
    $canonical = implode('&', $pairs);
    $stringToSign = 'GET&%2F&' . percentEncode($canonical);
    $params['Signature'] = base64_encode(hash_hmac('sha1', $stringToSign, $secret . '&', true));

    $query = http_build_query($params, '', '&', PHP_QUERY_RFC3986);
    $url = 'https://ecs.' . $region . '.aliyuncs.com/?' . $query;
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 25,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER => ['Accept: application/json'],
    ]);
    $raw = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);
    if ($raw === false) {
        throw new RuntimeException('Alibaba API transport failed: ' . $curlError);
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        throw new RuntimeException('Alibaba API returned invalid JSON.');
    }
    if ($status < 200 || $status >= 300 || isset($decoded['Code'])) {
        $code = is_string($decoded['Code'] ?? null) ? $decoded['Code'] : 'AlibabaApiError';
        throw new RuntimeException('Alibaba API request rejected: ' . $code);
    }
    return $decoded;
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if ($path !== '/ecs/instances' && $path !== '/') {
    respond(404, ['ok' => false, 'error' => 'not_found']);
}

try {
    $result = alibabaRpcGet($accessKeyId, $accessKeySecret, $region);
    $instances = $result['Instances']['Instance'] ?? [];
    if (!is_array($instances)) {
        $instances = [];
    }
    $safeInstances = array_map(static function (array $item): array {
        return [
            'id' => $item['InstanceId'] ?? null,
            'name' => $item['InstanceName'] ?? null,
            'status' => $item['Status'] ?? null,
            'region' => $item['RegionId'] ?? null,
            'zone' => $item['ZoneId'] ?? null,
            'publicIp' => $item['PublicIpAddress']['IpAddress'][0] ?? null,
            'privateIp' => $item['VpcAttributes']['PrivateIpAddress']['IpAddress'][0] ?? null,
            'cpu' => $item['Cpu'] ?? null,
            'memoryMb' => $item['Memory'] ?? null,
        ];
    }, array_values(array_filter($instances, 'is_array')));

    respond(200, [
        'ok' => true,
        'provider' => 'Alibaba Cloud ECS',
        'region' => $region,
        'readOnly' => true,
        'count' => count($safeInstances),
        'instances' => $safeInstances,
    ]);
} catch (Throwable $error) {
    error_log('[planetbintang-alibaba] ' . $error->getMessage());
    respond(502, ['ok' => false, 'error' => 'provider_request_failed']);
}
