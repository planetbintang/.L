<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';
$user = authRequireUser();
if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
authJson(200, [
    'ok' => true,
    'authenticated' => true,
    'provider' => 'github',
    'user' => $user,
    'csrfToken' => $_SESSION['csrf_token'],
]);
