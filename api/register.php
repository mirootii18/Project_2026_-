<?php
// api/register.php
error_reporting(0);
ini_set('display_errors', 0);

require_once 'connect.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Нет данных']);
    exit();
}

$firstname = trim($data['firstname'] ?? '');
$lastname = trim($data['lastname'] ?? '');
$phone = trim($data['phone'] ?? '');
$password = $data['password'] ?? '';

// Проверки
if (empty($firstname) || empty($lastname) || empty($phone) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'Заполните все поля']);
    exit();
}

// Очистка телефона
$phone_clean = preg_replace('/[^0-9]/', '', $phone);
if (strlen($phone_clean) < 10) {
    echo json_encode(['success' => false, 'message' => 'Некорректный номер телефона']);
    exit();
}

// Проверка пароля
if (strlen($password) < 4) {
    echo json_encode(['success' => false, 'message' => 'Пароль должен быть не менее 4 символов']);
    exit();
}

// Проверяем существование пользователя
$stmt = $pdo->prepare("SELECT id FROM users WHERE phone = ?");
$stmt->execute([$phone]);
if ($stmt->fetch()) {
    echo json_encode(['success' => false, 'message' => 'Пользователь с таким номером уже существует']);
    exit();
}

// Создаем пользователя
$hashed_password = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT INTO users (firstname, lastname, phone, password) VALUES (?, ?, ?, ?)");
$result = $stmt->execute([$firstname, $lastname, $phone, $hashed_password]);

if ($result) {
    $user_id = $pdo->lastInsertId();
    $token = bin2hex(random_bytes(32));
    
    echo json_encode([
        'success' => true,
        'message' => 'Регистрация успешна!',
        'data' => [
            'user_id' => $user_id,
            'firstname' => $firstname,
            'lastname' => $lastname,
            'phone' => $phone,
            'token' => $token
        ]
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Ошибка при регистрации']);
}
?>