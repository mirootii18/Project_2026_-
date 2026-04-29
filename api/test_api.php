<?php
// api/test_api.php
error_reporting(0);
ini_set('display_errors', 0);

require_once 'connect.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$action = $_GET['action'] ?? '';

// GET запросы
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    switch ($action) {
        case 'get_questions':
            getQuestions();
            break;
        case 'get_user_stats':
            getUserStats();
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Неизвестное действие']);
    }
}

// POST запросы
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    switch ($action) {
        case 'save_result':
            saveTestResult();
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Неизвестное действие']);
    }
}

// Функция получения вопросов
function getQuestions() {
    global $pdo;
    
    $ticket = $_GET['ticket'] ?? 1;
    
    try {
        $stmt = $pdo->prepare("SELECT * FROM questions WHERE ticket_number = ?");
        $stmt->execute([$ticket]);
        $questions = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'questions' => $questions
        ]);
    } catch(PDOException $e) {
        echo json_encode([
            'success' => false,
            'message' => 'Ошибка загрузки вопросов'
        ]);
    }
}

// Функция получения статистики пользователя
function getUserStats() {
    global $pdo;
    
    $user_id = $_GET['user_id'] ?? 0;
    
    if (!$user_id) {
        echo json_encode(['success' => false, 'message' => 'Не указан ID пользователя']);
        return;
    }
    
    try {
        $stmt = $pdo->prepare("SELECT theory_progress, tests_passed, average_score FROM users WHERE id = ?");
        $stmt->execute([$user_id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'data' => $user ?: ['theory_progress' => 0, 'tests_passed' => 0, 'average_score' => 0]
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка получения статистики']);
    }
}

// Функция сохранения результата теста
function saveTestResult() {
    global $pdo;
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        echo json_encode(['success' => false, 'message' => 'Нет данных']);
        return;
    }
    
    $user_id = $data['user_id'] ?? 0;
    $ticket_number = $data['ticket_number'] ?? 0;
    $score = $data['score'] ?? 0;
    $total_questions = $data['total_questions'] ?? 0;
    $correct_answers = $data['correct_answers'] ?? 0;
    $errors_count = $data['errors_count'] ?? 0;
    $passed = $data['passed'] ? 1 : 0;
    $answers_data = json_encode($data['answers_data'] ?? []);
    
    try {
        // Сохраняем результат
        $stmt = $pdo->prepare("INSERT INTO test_results (user_id, ticket_number, score, total_questions, correct_answers, errors_count, passed, answers_data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$user_id, $ticket_number, $score, $total_questions, $correct_answers, $errors_count, $passed, $answers_data]);
        
        // Обновляем прогресс пользователя
        $stmt = $pdo->prepare("SELECT ticket_number, AVG(score) as avg_score, COUNT(*) as total_tests FROM test_results WHERE user_id = ? AND passed = 1 GROUP BY ticket_number");
        $stmt->execute([$user_id]);
        $stats = $stmt->fetch(PDO::FETCH_ASSOC);
        
        $average_score = round($stats['avg_score'] ?? 0);
        $tests_passed = $stats['total_tests'] ?? 0;
        
        // Обновляем данные пользователя
        $stmt = $pdo->prepare("UPDATE users SET theory_progress = ?, tests_passed = ?, average_score = ? WHERE id = ?");
        $stmt->execute([$average_score, $tests_passed, $average_score, $user_id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Результат сохранен',
            'stats' => [
                'average_score' => $average_score,
                'tests_passed' => $tests_passed
            ]
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка сохранения результата']);
    }
}
?>