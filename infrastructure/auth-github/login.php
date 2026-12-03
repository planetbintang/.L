<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

authStartSession();
$clientId = envValue('GITHUB_CLIENT_ID');
$redirectUri = envValue('GITHUB_REDIRECT_URI');
if ($clientId === '' || $redirectUri === '') {
    authJson(503, ['ok' => false, 'error' => 'github_oauth_not_configured']);
}
if (!filter_var($redirectUri, FILTER_VALIDATE_URL) || !str_starts_with($redirectUri, 'https://')) {
    authJson(500, ['ok' => false, 'error' => 'invalid_oauth_redirect_uri']);
}

$state = bin2hex(random_bytes(32));
$verifier = rtrim(strtr(base64_encode(random_bytes(64)), '+/', '-_'), '=');
$challenge = rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
$_SESSION['github_oauth_state'] = $state;
$_SESSION['github_pkce_verifier'] = $verifier;
$_SESSION['github_oauth_started'] = time();

$params = [
    'client_id' => $clientId,
    'redirect_uri' => $redirectUri,
    'scope' => 'read:user',
    'state' => $state,
    'code_challenge' => $challenge,
    'code_challenge_method' => 'S256',
    'allow_signup' => 'false',
];
header('Cache-Control: no-store');
header('Location: https://github.com/login/oauth/authorize?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986), true, 302);
exit;
