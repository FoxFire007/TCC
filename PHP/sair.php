<?php
require_once __DIR__ . '/iniciar_sessao.php';

$_SESSION = [];

if (ini_get('session.use_cookies')) {
    $parametrosCookie = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires' => time() - 42000,
        'path' => $parametrosCookie['path'],
        'domain' => $parametrosCookie['domain'],
        'secure' => $parametrosCookie['secure'],
        'httponly' => $parametrosCookie['httponly'],
        'samesite' => $parametrosCookie['samesite'] ?? 'Lax',
    ]);
}

session_destroy();
header('Cache-Control: no-store, private');
header('Location: ../index.html', true, 303);
exit;
