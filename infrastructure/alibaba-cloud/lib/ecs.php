<?php
declare(strict_types=1);

function pbAlibabaEncode(string $value): string {
    return str_replace('%7E', '~', rawurlencode($value));
}

/** Alibaba ECS RPC DescribeInstances, read-only. */
function pbAlibabaDescribeInstances(): array {
    $id = getenv('ALIBABA_ACCESS_KEY_ID') ?: '';
    $secret = getenv('ALIBABA_ACCESS_KEY_SECRET') ?: '';
    $region = getenv('ALIBABA_REGION') ?: 'ap-southeast-5';
    if ($id === '' || $secret === '') throw new RuntimeException('Alibaba RAM credentials are not configured.');
    if (!preg_match('/^[a-z0-9-]+$/', $region)) throw new RuntimeException('Invalid Alibaba region.');

    $params = [
        'AccessKeyId' => $id,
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
    foreach ($params as $key => $value) $pairs[] = pbAlibabaEncode($key) . '=' . pbAlibabaEncode($value);
    $toSign = 'GET&%2F&' . pbAlibabaEncode(implode('&', $pairs));
    $params['Signature'] = base64_encode(hash_hmac('sha1', $toSign, $secret . '&', true));
    $url = 'https://ecs.' . $region . '.aliyuncs.com/?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986);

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
    $err = curl_error($ch);
    curl_close($ch);
    if (!is_string($raw)) throw new RuntimeException('Alibaba transport failed: ' . $err);
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) throw new RuntimeException('Alibaba returned invalid JSON.');
    if ($status < 200 || $status >= 300 || isset($decoded['Code'])) {
        $code = is_string($decoded['Code'] ?? null) ? $decoded['Code'] : 'AlibabaApiError';
        throw new RuntimeException('Alibaba API rejected request: ' . $code);
    }
    return ['region' => $region, 'instances' => $decoded['Instances']['Instance'] ?? []];
}
