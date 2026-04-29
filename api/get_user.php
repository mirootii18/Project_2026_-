<?php
// api/get_user.php
error_reporting(0);
ini_set('display_errors', 0);

require_once 'connect.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Session-Token');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Получаем user_id из запроса
$user_id = $_GET['user_id'] ?? $_POST['user_id'] ?? null;

if (!$user_id) {
    echo json_encode(['success' => false, 'message' => 'Не указан ID пользователя']);
    exit();
}

// Получаем данные пользователя
$stmt = $pdo->prepare("SELECT id, firstname, lastname, phone, created_at FROM users WHERE id = ?");
$stmt->execute([$user_id]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    echo json_encode(['success' => false, 'message' => 'Пользователь не найден']);
    exit();
}

echo json_encode([
    'success' => true,
    'data' => $user
]);
?>