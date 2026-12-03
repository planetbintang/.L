<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

authStartSession();
$state = (string)($_GET['state'] ?? '');
$code = (string)($_GET['code'] ?? '');
$expectedState = (string)($_SESSION['github_oauth_state'] ?? '');
$verifier = (string)($_SESSION['github_pkce_verifier'] ?? '');
$started = (int)($_SESSION['github_oauth_started'] ?? 0);

unset($_SESSION['github_oauth_state'], $_SESSION['github_pkce_verifier'], $_SESSION['github_oauth_started']);
if (isset($_GET['error']) || $code === '' || $state === '' || $expectedState === ''
    || !hash_equals($expectedState, $state) || $verifier === ''
    || $started < time() - 600 || $started > time()) {
    authJson(400, ['ok' => false, 'error' => 'oauth_callback_rejected']);
}

$clientId = envValue('GITHUB_CLIENT_ID');
$clientSecret = envValue('GITHUB_CLIENT_SECRET');
$redirectUri = envValue('GITHUB_REDIRECT_URI');
if ($clientId === '' || $clientSecret === '' || $redirectUri === '' || envValue('GITHUB_ALLOWED_LOGINS') === '') {
    authJson(503, ['ok' => false, 'error' => 'github_oauth_or_allowlist_not_configured']);
}

try {
    $token = authCurlJson('https://github.com/login/oauth/access_token', [
        'Accept: application/json',
        'Content-Type: application/x-www-form-urlencoded',
        'User-Agent: PLANETBINTANG-Auth',
    ], [
        'client_id' => $clientId,
        'client_secret' => $clientSecret,
        'code' => $code,
        'redirect_uri' => $redirectUri,
        'code_verifier' => $verifier,
    ]);
    $accessToken = (string)($token['access_token'] ?? '');
    if ($accessToken === '') throw new RuntimeException('GitHub did not return an access token.');

    $profile = authCurlJson('https://api.github.com/user', [
        'Accept: application/vnd.github+json',
        'Authorization: Bearer ' . $accessToken,
        'X-GitHub-Api-Version: 2022-11-28',
        'User-Agent: PLANETBINTANG-Auth',
    ]);
    if (empty($profile['id']) || empty($profile['login'])) {
        throw new RuntimeException('GitHub profile is incomplete.');
    }
    if (!authLoginAllowed((string)$profile['login'])) {
        authJson(403, ['ok' => false, 'error' => 'github_account_not_allowlisted']);
    }

    // Keep only minimum identity data. Do not retain the GitHub access token.
    session_regenerate_id(true);
    $_SESSION['github_user'] = [
        'id' => (int)$profile['id'],
        'login' => (string)$profile['login'],
        'name' => isset($profile['name']) ? (string)$profile['name'] : null,
        'avatar_url' => isset($profile['avatar_url']) ? (string)$profile['avatar_url'] : null,
        'html_url' => isset($profile['html_url']) ? (string)$profile['html_url'] : null,
        'authenticated_at' => time(),
    ];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    $appUrl = rtrim(envValue('APP_BASE_URL'), '/');
    if ($appUrl === '' || !str_starts_with($appUrl, 'https://')) {
        throw new RuntimeException('APP_BASE_URL must be configured with HTTPS.');
    }
    header('Cache-Control: no-store');
    header('Location: ' . $appUrl . '/?login=success', true, 303);
    exit;
} catch (Throwable $error) {
    error_log('[planetbintang-github-oauth] ' . $error->getMessage());
    authJson(502, ['ok' => false, 'error' => 'github_authentication_failed']);
}
