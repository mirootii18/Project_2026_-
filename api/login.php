<?php
// api/login.php
error_reporting(0);
ini_set('display_errors', 0);

require_once 'connect.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Нет данных']);
    exit();
}

$phone = trim($data['phone'] ?? '');
$password = $data['password'] ?? '';

if (empty($phone) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Введите телефон и пароль']);
    exit();
}

// Ищем пользователя
$stmt = $pdo->prepare("SELECT id, firstname, lastname, phone, password FROM users WHERE phone = ?");
$stmt->execute([$phone]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    echo json_encode(['success' => false, 'message' => 'Неверный телефон или пароль']);
    exit();
}

// Проверяем пароль
if (!password_verify($password, $user['password'])) {
    echo json_encode(['success' => false, 'message' => 'Неверный телефон или пароль']);
    exit();
}

// Создаем токен
$token = bin2hex(random_bytes(32));

echo json_encode([
    'success' => true,
    'message' => 'Вход выполнен успешно!',
    'data' => [
        'user_id' => $user['id'],
        'firstname' => $user['firstname'],
        'lastname' => $user['lastname'],
        'phone' => $user['phone'],
        'token' => $token
    ]
]);
?>