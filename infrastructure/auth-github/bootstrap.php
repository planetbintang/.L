<?php
declare(strict_types=1);

/**
 * Shared authentication bootstrap. Configure all values in the VPS environment.
 * Never place OAuth secrets in GitHub Pages, JavaScript, or this repository.
 */
function envValue(string $key, string $default = ''): string {
    $value = getenv($key);
    return $value === false ? $default : trim($value);
}

function authJson(int $status, array $payload): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function authCors(): void {
    $allowed = envValue('CORS_ALLOWED_ORIGIN');
    $origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '' && $allowed !== '' && hash_equals($allowed, $origin)) {
        header('Access-Control-Allow-Origin: ' . $allowed);
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Vary: Origin');
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        if ($origin === '' || $allowed === '' || !hash_equals($allowed, $origin)) {
            authJson(403, ['ok' => false, 'error' => 'cors_origin_rejected']);
        }
        http_response_code(204);
        exit;
    }
}

function authLoginAllowed(string $login): bool {
    $raw = envValue('GITHUB_ALLOWED_LOGINS');
    if ($raw === '') return false;
    $allowed = array_filter(array_map(
        static fn(string $item): string => strtolower(trim($item)),
        explode(',', $raw)
    ));
    return in_array(strtolower($login), $allowed, true);
}

function authHttps(): bool {
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') return true;
    // Only trust forwarded proto when the reverse proxy is configured to overwrite it.
    return envValue('TRUST_PROXY_HTTPS') === '1'
        && strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';
}

function authStartSession(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    authCors();
    if (!authHttps() && envValue('APP_ENV', 'production') === 'production') {
        authJson(400, ['ok' => false, 'error' => 'https_required']);
    }
    $sameSite = envValue('SESSION_COOKIE_SAMESITE', 'Lax');
    if (!in_array($sameSite, ['Lax', 'Strict', 'None'], true)) $sameSite = 'Lax';
    if ($sameSite === 'None' && !authHttps()) {
        authJson(500, ['ok' => false, 'error' => 'secure_cookie_required_for_samesite_none']);
    }
    session_name('PBSESSID');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', $sameSite);
    ini_set('session.cookie_secure', authHttps() ? '1' : '0');
    ini_set('session.gc_maxlifetime', '3600');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => authHttps(),
        'httponly' => true,
        'samesite' => $sameSite,
    ]);
    session_start();
}

function authRequireUser(): array {
    authStartSession();
    $user = $_SESSION['github_user'] ?? null;
    if (!is_array($user) || empty($user['id']) || empty($user['login'])
        || !authLoginAllowed((string)$user['login'])) {
        authJson(401, ['ok' => false, 'error' => 'authentication_required_or_not_allowed']);
    }
    return $user;
}

function authRequireCsrf(): void {
    authStartSession();
    $provided = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    $expected = (string)($_SESSION['csrf_token'] ?? '');
    if ($provided === '' || $expected === '' || !hash_equals($expected, $provided)) {
        authJson(403, ['ok' => false, 'error' => 'csrf_validation_failed']);
    }
}

function authCurlJson(string $url, array $headers, ?array $postFields = null): array {
    $ch = curl_init($url);
    $options = [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_HTTPHEADER => $headers,
    ];
    if ($postFields !== null) {
        $options[CURLOPT_POST] = true;
        $options[CURLOPT_POSTFIELDS] = http_build_query($postFields, '', '&', PHP_QUERY_RFC3986);
    }
    curl_setopt_array($ch, $options);
    $raw = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if (!is_string($raw) || $status < 200 || $status >= 300) {
        throw new RuntimeException('Remote authentication request failed.');
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) throw new RuntimeException('Remote service returned invalid JSON.');
    return $decoded;
}
