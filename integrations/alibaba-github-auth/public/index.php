<?php
declare(strict_types=1);

/**
 * PLANETBINTANG GitHub sign-in gateway for Alibaba Cloud RAM-backed services.
 * Deploy this PHP entrypoint on a server with HTTPS. GitHub Pages cannot run PHP.
 */
session_name('PB_AUTH');
session_set_cookie_params([
    'lifetime' => 0, 'path' => '/', 'secure' => true,
    'httponly' => true, 'samesite' => 'Lax',
]);
session_start();
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');

function envv(string $key, string $default = ''): string {
    $value = getenv($key);
    return $value === false ? $default : trim($value);
}
function respond(int $status, array $data): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_SLASHES);
    exit;
}
function githubRequest(string $url, array $fields = []): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query($fields),
        CURLOPT_HTTPHEADER => ['Accept: application/json', 'User-Agent: PLANETBINTANG-Auth'],
        CURLOPT_TIMEOUT => 15,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    $raw = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($raw === false) {
        curl_close($ch);
        throw new RuntimeException('GitHub connection failed');
    }
    curl_close($ch);
    $json = json_decode($raw, true);
    if ($code < 200 || $code >= 300 || !is_array($json)) {
        throw new RuntimeException('GitHub OAuth request rejected');
    }
    return $json;
}

$clientId = envv('GITHUB_CLIENT_ID');
$clientSecret = envv('GITHUB_CLIENT_SECRET');
$redirectUri = envv('GITHUB_REDIRECT_URI');
$allowed = array_filter(array_map('trim', explode(',', envv('GITHUB_ALLOWED_LOGINS'))));
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($path === '/auth/login') {
    if ($clientId === '' || $redirectUri === '') {
        respond(503, ['error' => 'GitHub OAuth belum dikonfigurasi di server']);
    }
    $state = bin2hex(random_bytes(32));
    $_SESSION['oauth_state'] = $state;
    $query = http_build_query([
        'client_id' => $clientId,
        'redirect_uri' => $redirectUri,
        'scope' => 'read:user user:email',
        'state' => $state,
    ]);
    header('Location: https://github.com/login/oauth/authorize?' . $query, true, 302);
    exit;
}

if ($path === '/auth/callback') {
    $state = (string) ($_GET['state'] ?? '');
    $code = (string) ($_GET['code'] ?? '');
    $expected = (string) ($_SESSION['oauth_state'] ?? '');
    unset($_SESSION['oauth_state']);
    if ($state === '' || $expected === '' || !hash_equals($expected, $state) || $code === '') {
        respond(400, ['error' => 'OAuth state tidak valid']);
    }
    if ($clientId === '' || $clientSecret === '') {
        respond(503, ['error' => 'Kredensial GitHub OAuth belum dikonfigurasi']);
    }
    try {
        $token = githubRequest('https://github.com/login/oauth/access_token', [
            'client_id' => $clientId, 'client_secret' => $clientSecret, 'code' => $code,
            'redirect_uri' => $redirectUri,
        ]);
        $accessToken = (string) ($token['access_token'] ?? '');
        if ($accessToken === '') {
            throw new RuntimeException('GitHub tidak memberikan access token');
        }
        $ch = curl_init('https://api.github.com/user');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => [
                'Accept: application/vnd.github+json',
                'Authorization: Bearer ' . $accessToken,
                'User-Agent: PLANETBINTANG-Auth',
                'X-GitHub-Api-Version: 2022-11-28',
            ],
            CURLOPT_TIMEOUT => 15, CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
        ]);
        $raw = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        $user = json_decode((string) $raw, true);
        if ($status !== 200 || !is_array($user) || empty($user['login'])) {
            throw new RuntimeException('Tidak dapat memverifikasi profil GitHub');
        }
        $login = strtolower((string) $user['login']);
        $allowLower = array_map('strtolower', $allowed);
        if ($allowed && !in_array($login, $allowLower, true)) {
            respond(403, ['error' => 'Akun GitHub tidak diizinkan untuk PLANETBINTANG']);
        }
        session_regenerate_id(true);
        $_SESSION['github_user'] = [
            'id' => (int) ($user['id'] ?? 0),
            'login' => $login,
            'name' => (string) ($user['name'] ?? $login),
            'avatar_url' => (string) ($user['avatar_url'] ?? ''),
            'authenticated_at' => time(),
        ];
        // Do not retain the GitHub access token in the browser session.
        header('Location: /auth/success', true, 303);
        exit;
    } catch (Throwable $e) {
        error_log('PLANETBINTANG OAuth: ' . $e->getMessage());
        respond(502, ['error' => 'Autentikasi GitHub gagal. Periksa konfigurasi server.']);
    }
}

if ($path === '/api/session') {
    if (empty($_SESSION['github_user'])) respond(401, ['authenticated' => false]);
    respond(200, ['authenticated' => true, 'user' => $_SESSION['github_user']]);
}
if ($path === '/api/alibaba/status') {
    if (empty($_SESSION['github_user'])) respond(401, ['error' => 'Login GitHub diperlukan']);
    $configured = envv('ALIBABA_RAM_ROLE_ARN') !== ''
        && envv('ALIBABA_REGION') !== ''
        && (envv('ALIBABA_ACCESS_KEY_ID') !== '' && envv('ALIBABA_ACCESS_KEY_SECRET') !== '');
    respond(200, [
        'provider' => 'Alibaba Cloud RAM',
        'configured' => $configured,
        'message' => $configured
            ? 'Konfigurasi kredensial server terdeteksi; API RAM belum diuji.'
            : 'Konfigurasi RAM belum lengkap. Kredensial harus disimpan sebagai environment variables server.',
    ]);
}
if ($path === '/auth/logout') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $p['path'], '', true, true);
    }
    session_destroy();
    header('Location: /', true, 303);
    exit;
}
if ($path === '/auth/success') {
    if (empty($_SESSION['github_user'])) { header('Location: /auth/login'); exit; }
    header('Content-Type: text/html; charset=utf-8');
    $name = htmlspecialchars($_SESSION['github_user']['name'], ENT_QUOTES, 'UTF-8');
    echo '<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>PLANETBINTANG</title><body><main><h1>Login GitHub berhasil</h1><p>Selamat datang, ' . $name . '.</p><p>Identitas GitHub terverifikasi. Akses Alibaba Cloud RAM tetap memerlukan konfigurasi dan izin server.</p><a href="/api/alibaba/status">Periksa status RAM</a> · <a href="/auth/logout">Keluar</a></main></body></html>';
    exit;
}
http_response_code(404);
echo 'Not Found';
